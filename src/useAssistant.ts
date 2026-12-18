import { useCallback, useEffect, useRef, useState } from "react";
import type { Phase } from "./Core";

export const clock = (at = Date.now()) => new Date(at).toTimeString().slice(0, 8);
export const telemetry = {
  ram_gb: 5.1,
  ram_total_gb: 8,
  gpu_load: 42,
  gpu_temp_c: 54,
  doa_deg: 42,
  hand_fps: 30,
};
const initialReply = "Diagnostics complete. Thermal load nominal at 54°C. All systems operational.";
const tools = {
  system: {
    title: "System diagnostics",
    fn: "fetch_telemetry",
    data: telemetry,
    reply: initialReply,
  },
  sensors: {
    title: "Sensor check",
    fn: "check_sensors",
    data: { doa_deg: 42, hand_fps: 30, hand_locked: true },
    reply: "Audio direction is 42 degrees. Hand tracking is locked at 30 frames per second.",
  },
  help: {
    title: "Command reference",
    fn: "list_commands",
    data: { commands: ["Run diagnostics", "Check sensors", "What time is it?"] },
    reply: "Try “Run diagnostics”, “Check sensors” or “What time is it?” in this demo.",
  },
  time: { title: "Local time", fn: "read_clock", data: { time: "" }, reply: "" },
};
type Recognition = {
  start(): void;
  abort(): void;
  interimResults: boolean;
  lang: string;
  onresult: (event: { results: { 0: { 0: { transcript: string }; isFinal: boolean } } }) => void;
  onend: () => void;
  onerror: (event: { error: string }) => void;
};

export default function useAssistant() {
  const [phase, setPhase] = useState<Phase>("Speaking");
  const [reply, setReply] = useState(initialReply);
  const [streamId, setStreamId] = useState(0);
  const [partial, setPartial] = useState("");
  const [voice, setVoice] = useState(false);
  const [typing, setTyping] = useState(false);
  const [mic, setMic] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [tool, setTool] = useState<(typeof tools)[keyof typeof tools]>(tools.system);
  const [events, setEvents] = useState(() =>
    [
      "Voice output started",
      "Diagnostics complete",
      "Tool call initiated",
      "Voice input received",
    ].map((name, i) => ({ name, time: clock(Date.now() - [0, 300, 1600, 2800][i]) })),
  );
  const timer = useRef<number>(0);
  const epoch = useRef(0);
  const audio = useRef<{
    stream: MediaStream;
    ctx: AudioContext;
    fft: AnalyserNode;
    frame: number;
  } | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const isSpeaking = useRef(false);
  const voiceEnabled = useRef(false);
  const log = useCallback(
    (name: string) => setEvents((list) => [{ name, time: clock() }, ...list].slice(0, 50)),
    [],
  );

  function cancel() {
    ++epoch.current;
    window.clearTimeout(timer.current);
    isSpeaking.current = false;
    window.speechSynthesis?.cancel();
    const old = recognition.current;
    recognition.current = null;
    old?.abort();
  }
  function release() {
    const active = audio.current;
    if (active) {
      cancelAnimationFrame(active.frame);
      active.stream.getTracks().forEach((track) => track.stop());
      void active.ctx.close();
      audio.current = null;
    }
    setMic(false);
    setAnalyser(null);
  }
  useEffect(
    () => () => {
      cancel();
      release();
    },
    [],
  );

  function say(text: string) {
    cancel();
    const id = epoch.current;
    setReply(text);
    setStreamId(id);
    setPhase("Speaking");
    log("Voice output started");
    isSpeaking.current = true;
    const done = () => {
      if (id !== epoch.current || !isSpeaking.current) return;
      isSpeaking.current = false;
      if (audio.current) listen();
      else setPhase("Idle");
    };
    if (voiceEnabled.current && window.speechSynthesis) {
      const speech = new SpeechSynthesisUtterance(text);
      speech.onend = done;
      speech.onerror = done;
      window.speechSynthesis.speak(speech);
    } else timer.current = window.setTimeout(done, Math.max(4200, text.length * 65));
  }
  function toggleVoice() {
    voiceEnabled.current = !voiceEnabled.current;
    setVoice(voiceEnabled.current);
    if (voiceEnabled.current && (phase === "Speaking" || phase === "Idle")) say(reply);
    else window.speechSynthesis?.cancel();
  }
  function submit(command: string, skipThinking = false) {
    if (!command.trim()) return;
    cancel();
    setTyping(false);
    setAnalyser(null);
    setPartial(command);
    setPhase(skipThinking ? "Tool call" : "Thinking");
    log("Command received");
    const selected = /sensor|hand|audio|camera/i.test(command)
      ? tools.sensors
      : /time|clock/i.test(command)
        ? { ...tools.time, data: { time: clock() }, reply: `The local time is ${clock()}.` }
        : /diagnos|system|telemetry|temperature|gpu|status|memory/i.test(command)
          ? tools.system
          : tools.help;
    timer.current = window.setTimeout(
      () => {
        setTool(selected);
        setPhase("Tool call");
        log("Tool call initiated");
        timer.current = window.setTimeout(() => {
          log("Tool call complete");
          say(selected.reply);
        }, 1600);
      },
      skipThinking ? 0 : 650,
    );
  }
  function keyboard(message = "") {
    cancel();
    release();
    setPartial(message);
    setTyping(true);
    setPhase("Listening");
  }
  function listen() {
    cancel();
    const id = epoch.current;
    const browser = window as Window & {
      SpeechRecognition?: new () => Recognition;
      webkitSpeechRecognition?: new () => Recognition;
    };
    const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Speech) {
      keyboard("Speech recognition unavailable. Type a command.");
      return;
    }
    setAnalyser(audio.current?.fft ?? null);
    setPhase("Listening");
    setPartial("");
    const rec = new Speech();
    rec.interimResults = true;
    rec.lang = "en-US";
    recognition.current = rec;
    rec.onresult = (e) => {
      if (id !== epoch.current) return;
      const result = e.results[0];
      setPartial(result[0].transcript);
      if (result.isFinal) submit(result[0].transcript);
    };
    rec.onend = () => {
      if (id === epoch.current) {
        release();
        setPhase("Idle");
      }
    };
    rec.onerror = (e) => {
      if (id !== epoch.current) return;
      if (e.error === "no-speech") {
        release();
        setPhase("Idle");
      } else keyboard("Speech recognition unavailable. Type a command.");
    };
    try {
      rec.start();
    } catch {
      keyboard("Speech recognition unavailable. Type a command.");
    }
  }
  function interrupt() {
    cancel();
    setPhase("Interrupted");
    log("Output interrupted");
    timer.current = window.setTimeout(listen, 320);
  }
  async function toggleMic() {
    cancel();
    setTyping(false);
    if (mic) {
      release();
      setPhase("Idle");
      log("Mic disabled");
      return;
    }
    const id = epoch.current;
    setMic(true);
    setPartial("Waiting for microphone access…");
    setPhase("Listening");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (id !== epoch.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const ctx = new AudioContext();
      const fft = ctx.createAnalyser();
      fft.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(fft);
      const active = { stream, ctx, fft, frame: 0 };
      audio.current = active;
      const samples = new Float32Array(fft.fftSize);
      let loud = 0;
      function monitor() {
        if (isSpeaking.current) {
          fft.getFloatTimeDomainData(samples);
          const energy = samples.reduce((sum, v) => sum + v * v, 0) / samples.length;
          loud = energy > 0.004 ? loud + 1 : 0;
          if (loud >= 3) {
            loud = 0;
            interrupt();
          }
        }
        active.frame = requestAnimationFrame(monitor);
      }
      monitor();
      log("Microphone enabled");
      if (phase === "Speaking") interrupt();
      else listen();
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      if (id === epoch.current) keyboard("Microphone unavailable. Type a command.");
    }
  }
  function preview(next: Phase) {
    cancel();
    release();
    setTyping(false);
    setPartial(next === "Listening" ? "Run system diagnostics…" : "Run system diagnostics.");
    setTool(tools.system);
    setReply(initialReply);
    setStreamId(0);
    setPhase(next);
    log(`Preview: ${next}`);
    if (next === "Tool call" || next === "Thinking")
      submit("Run system diagnostics", next === "Tool call");
    if (next === "Interrupted") timer.current = window.setTimeout(() => setPhase("Listening"), 800);
    if (next === "Speaking" && voiceEnabled.current) say(initialReply);
  }
  return {
    phase,
    reply,
    streamId,
    partial,
    tool,
    events,
    typing,
    voice,
    mic,
    analyser,
    toggleVoice,
    toggleMic,
    preview,
    keyboard,
    submit,
    log,
  };
}
