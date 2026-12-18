import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  AudioLines,
  Box,
  Braces,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  FlipHorizontal2,
  Keyboard,
  Maximize2,
  Mic,
  MicOff,
  Radio,
  Signal,
  SquareTerminal,
  Thermometer,
  Volume2,
  VolumeX,
  X,
  SendHorizontal,
  type LucideIcon,
} from "lucide-react";
import Board from "./Board";
import Camera from "./Camera";
import Core, { type Phase } from "./Core";
import useAssistant, { clock, telemetry } from "./useAssistant";

type Assistant = ReturnType<typeof useAssistant>;
type Modal = "Session log" | "3D inspector" | "Demo mode";

function Clock() {
  const [time, setTime] = useState(clock());
  useEffect(() => {
    const timer = setInterval(() => setTime(clock()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <time className="clock" data-source="system.local_time">
      {time}
    </time>
  );
}

function Header({ mirror, flip, demo }: { mirror: boolean; flip: () => void; demo: () => void }) {
  return (
    <header className="system-bar">
      <div className="brand-set flex items-center">
        <div className="brand flex items-center">
          <svg
            viewBox="-24 -24 48 48"
            width="46"
            height="46"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            {[0, 120, 240].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M-17 -12A21 21 0 0 1 17 -12" strokeWidth="3" />
                <path d="M-13 -9A16 16 0 0 1 13 -9" strokeWidth="1.4" />
                <path d="M-10 -6H10L7 -2H-7Z" stroke="none" fill="currentColor" />
              </g>
            ))}
            <path d="M-4 -1H4L0 6Z" fill="currentColor" stroke="none" />
          </svg>
          <h1>J.A.R.V.I.S.</h1>
        </div>
        <i className="divider" />
        <button
          className="mirror flex items-center gap-2"
          onClick={flip}
          aria-pressed={mirror}
          aria-label="Optical mirror"
        >
          <FlipHorizontal2 size={17} />
          <span>Optical mirror</span>
          <b className="switch" />
          {mirror ? "On" : "Off"}
        </button>
      </div>
      <div
        className="pipeline flex items-center justify-center"
        data-source="voice.rtt_ms vad.active"
      >
        <span className="flex items-center gap-2">
          <Signal size={20} strokeWidth={2.5} /> WebRTC <b>240 ms</b>
        </span>
        <i className="divider" />
        <span className="flex items-center gap-2">
          <i className="dot" />
          VAD active
        </span>
      </div>
      <div className="header-stats flex items-center justify-end">
        <button className="demo flex items-center gap-2" onClick={demo}>
          Demo <ChevronDown size={14} />
        </button>
        <span className="thermal flex items-center gap-2" data-source="telemetry.gpu_temp_c">
          <Thermometer size={18} />
          GPU <b>{telemetry.gpu_temp_c}°C</b>
        </span>
        <i className="divider" />
        <Clock />
      </div>
    </header>
  );
}

function Title({
  icon: Icon,
  children,
  expand,
}: {
  icon: LucideIcon;
  children: string;
  expand?: () => void;
}) {
  return (
    <div className="panel-title flex items-center">
      <Icon size={20} />
      <h2 className="mr-auto">{children}</h2>
      {expand ? (
        <button className="expand" aria-label={`Expand ${children}`} onClick={expand}>
          <Maximize2 size={16} />
        </button>
      ) : (
        <i className="marks" />
      )}
    </div>
  );
}

function Meter({
  name,
  percent,
  value,
  source,
}: {
  name: string;
  percent: number;
  value: ReactNode;
  source: string;
}) {
  return (
    <div className="meter" data-source={source}>
      <div className="flex justify-between items-baseline">
        {name}
        <strong>{value}</strong>
      </div>
      <div
        className="segments"
        role="meter"
        aria-label={name}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function Compass() {
  return (
    <svg
      className="compass"
      viewBox="-62 -62 124 124"
      fill="none"
      stroke="currentColor"
      aria-label="Audio direction 42 degrees"
    >
      <circle r="55" opacity=".46" />
      <circle r="43" opacity=".42" />
      <circle r="27" strokeDasharray="2 4" opacity=".42" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 6})`}
          d={`M${i % 5 === 0 ? 45 : 49} 0H52`}
          opacity={i % 5 === 0 ? 1 : 0.54}
        />
      ))}
      <path d="M0 -60V60M-60 0H60" opacity=".5" />
      <path d="M0 -59v7M0 59v-7M-59 0h7M59 0h-7" strokeWidth="2" />
      <g transform={`rotate(${telemetry.doa_deg})`}>
        <path
          d="M0 0L-16 -40A43 43 0 0 1 16 -40Z"
          fill="currentColor"
          fillOpacity=".14"
          stroke="none"
        />
        <path d="M0 0V-46" strokeWidth="2" />
        <path d="M0 -52L6 -37L0 -40L-6 -37Z" fill="currentColor" />
        <path d="M-19 -52A55 55 0 0 1 19 -52" strokeWidth="2" />
      </g>
      <circle r="8" fill="black" />
      <circle r="4" fill="currentColor" className="beacon" />
    </svg>
  );
}

function Events({ events }: { events: Assistant["events"] }) {
  return (
    <ol className="events" data-source="session.events">
      {events.map(({ name, time }, i) => (
        <li key={i}>
          <time>{time}</time>
          <i />
          {name}
        </li>
      ))}
    </ol>
  );
}

function Telemetry({
  events,
  expand,
  log,
}: {
  events: Assistant["events"];
  expand: () => void;
  log: Assistant["log"];
}) {
  return (
    <aside className="telemetry rail">
      <section className="frame compute">
        <Title icon={Cpu}>Edge compute</Title>
        <div className="meters">
          <div className="machine flex items-center justify-between" data-source="telemetry.device">
            Jetson Orin Nano <span>8 GB</span>
          </div>
          <Meter
            name="Memory"
            percent={(telemetry.ram_gb / telemetry.ram_total_gb) * 100}
            value={
              <>
                {telemetry.ram_gb} <span>/ 8.0 GB</span>
              </>
            }
            source="telemetry.ram_gb"
          />
          <Meter
            name="GPU load"
            percent={telemetry.gpu_load}
            value={`${telemetry.gpu_load}%`}
            source="telemetry.gpu_load"
          />
          <Meter
            name="Temperature"
            percent={telemetry.gpu_temp_c}
            value={`${telemetry.gpu_temp_c}°C`}
            source="telemetry.gpu_temp_c"
          />
        </div>
      </section>
      <section className="frame sensors">
        <Title icon={Radio}>Sensors</Title>
        <div className="sensor-body flex items-center">
          <Compass />
          <div className="sensor-values">
            <div data-source="telemetry.doa_deg">
              <span>
                <Mic />
                Audio DOA
              </span>
              <b>{telemetry.doa_deg}°</b>
            </div>
            <Camera log={log} />
          </div>
        </div>
      </section>
      <section className="frame log">
        <Title icon={Activity} expand={expand}>
          Session log
        </Title>
        <Events events={events.slice(0, 4)} />
      </section>
    </aside>
  );
}

function Context({
  tool,
  phase,
  expand,
}: {
  tool: Assistant["tool"];
  phase: Phase;
  expand: () => void;
}) {
  const [data, setData] = useState(false);
  const pending = phase === "Tool call" || phase === "Thinking";
  useEffect(() => {
    if (pending) setData(false);
  }, [pending]);
  return (
    <aside className="context rail">
      <section className="frame tools" data-source="tool.name tool.status tool.progress">
        <Title icon={SquareTerminal}>Tool context</Title>
        <div className="task" key={phase === "Tool call" ? "running" : "task"}>
          <div>
            <h3>{phase === "Thinking" ? "Processing command" : tool.title}</h3>
            <code>{phase === "Thinking" ? "resolve_command()" : `${tool.fn}()`}</code>
          </div>
          <div className="progress" data-active={pending}>
            <div className="flex items-center justify-between">
              {pending ? (
                <span>{phase === "Thinking" ? "Thinking…" : "Querying local API…"}</span>
              ) : (
                <>
                  <span className="flex items-center gap-2">
                    <CheckCircle2 size={16} />
                    Completed
                  </span>
                  100%
                </>
              )}
            </div>
            <div className="progress-track">
              <i />
            </div>
          </div>
        </div>
        <button
          className="data-toggle flex items-center gap-2"
          disabled={pending}
          aria-expanded={data}
          onClick={() => setData(!data)}
        >
          <Braces size={18} /> Response data <ChevronDown size={16} className="ml-auto" />
        </button>
        {data && (
          <pre data-source="tool.result" tabIndex={0}>
            {JSON.stringify(tool.data, null, 2)}
          </pre>
        )}
      </section>
      <section className="frame inspector" data-source="asset.id hand.yaw hand.zoom">
        <Title icon={Box} expand={expand}>
          3D inspector
        </Title>
        <div className="asset flex items-center gap-2">
          <i className="dot" />
          Jetson_Orin_Nano.glb
        </div>
        <Board />
      </section>
    </aside>
  );
}

function Transcript({ assistant: a }: { assistant: Assistant }) {
  const idle = a.phase === "Idle";
  const user = ["Listening", "Thinking", "Tool call"].includes(a.phase);
  const [length, setLength] = useState(a.reply.length);
  useEffect(() => {
    if (!a.streamId || a.phase !== "Speaking") return;
    let n = 0;
    setLength(0);
    const timer = setInterval(() => {
      n += 2;
      setLength(n);
      if (n >= a.reply.length) clearInterval(timer);
    }, 60);
    return () => clearInterval(timer);
  }, [a.streamId, a.phase, a.reply]);
  const text = idle
    ? "Ready for a command."
    : user
      ? a.partial || "Listening…"
      : a.streamId
        ? a.reply.slice(0, length)
        : a.reply;
  return (
    <footer className={`frame transcript ${idle ? "idle" : ""}`}>
      <div className="speech min-w-0 flex-1">
        {!idle && (
          <div className="transcript-title flex items-center gap-3">
            <AudioLines size={21} />
            <h2>{a.typing ? "Command input" : "Live transcript"}</h2>
            <i className="dot" />
          </div>
        )}
        {a.typing ? (
          <form
            className="command flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              a.submit(new FormData(e.currentTarget).get("text") as string);
            }}
          >
            <ChevronRight size={16} />
            <input
              className="flex-1 min-w-0"
              aria-label="Command"
              name="text"
              placeholder={a.partial || "Try “Run diagnostics” or “Check sensors”"}
              autoFocus
              autoComplete="off"
              maxLength={180}
              onKeyDown={(e) => {
                if (e.key === "Escape") a.preview("Idle");
              }}
            />
            <button aria-label="Send command">
              <SendHorizontal size={18} />
            </button>
          </form>
        ) : (
          <div
            className="words"
            data-source="transcript.partial transcript.delta"
            data-stale={a.phase === "Interrupted"}
          >
            <span>{user ? "You" : "J.A.R.V.I.S."}</span>
            <ChevronRight size={16} />
            {text}
            {!idle && <i />}
          </div>
        )}
      </div>
      <div className="actions flex items-center">
        <div className="barge" data-source="vad.barge_in_ts">
          <strong>
            <i className="dot" />
            {a.phase === "Speaking" ? "Barge-in ready" : a.phase}
          </strong>
          <span>
            {a.phase === "Speaking"
              ? a.mic
                ? "Speak to interrupt"
                : "Tap mic to interrupt"
              : a.typing
                ? "Enter to send"
                : a.mic
                  ? "Mic enabled"
                  : "Mic standby"}
          </span>
        </div>
        <i className="divider" />
        <button
          className="control"
          title={a.typing ? "Close keyboard" : "Type a command"}
          aria-label={a.typing ? "Close keyboard" : "Type a command"}
          onClick={() => (a.typing ? a.preview("Idle") : a.keyboard())}
        >
          {a.typing ? <X /> : <Keyboard />}
        </button>
        {"speechSynthesis" in window && (
          <button
            className="control"
            title={a.voice ? "Mute assistant" : "Enable voice playback"}
            aria-label={a.voice ? "Mute assistant" : "Enable voice playback"}
            aria-pressed={a.voice}
            onClick={a.toggleVoice}
          >
            {a.voice ? <Volume2 /> : <VolumeX />}
          </button>
        )}
        <button
          className="control mic"
          title={a.mic ? "Stop microphone" : "Enable microphone"}
          aria-label={a.mic ? "Stop microphone" : "Enable microphone"}
          aria-pressed={a.mic}
          onClick={a.toggleMic}
        >
          {a.mic ? <MicOff /> : <Mic />}
        </button>
      </div>
    </footer>
  );
}

function Overlay({
  name,
  children,
  close,
}: {
  name: Modal;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) close();
      }}
      className={name === "3D inspector" ? "large" : ""}
      aria-label={name}
    >
      <section className="frame">
        <div className="panel-title flex items-center justify-between">
          <h2>{name}</h2>
          <button onClick={close} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}

export default function App() {
  const [mirror, setMirror] = useState(false);
  const [modal, setModal] = useState<Modal | null>(null);
  const assistant = useAssistant();
  return (
    <div className={`hud ${mirror ? "mirrored" : ""}`}>
      <Header
        mirror={mirror}
        flip={() => {
          setMirror(!mirror);
          assistant.log(`Mirror ${mirror ? "disabled" : "enabled"}`);
        }}
        demo={() => setModal("Demo mode")}
      />
      <main>
        <Telemetry
          events={assistant.events}
          log={assistant.log}
          expand={() => setModal("Session log")}
        />
        <Core phase={assistant.phase} analyser={assistant.analyser} />
        <Context
          phase={assistant.phase}
          tool={assistant.tool}
          expand={() => setModal("3D inspector")}
        />
      </main>
      <Transcript assistant={assistant} />
      {modal && (
        <Overlay name={modal} close={() => setModal(null)}>
          {modal === "Session log" ? (
            <Events events={assistant.events} />
          ) : modal === "3D inspector" ? (
            <Board />
          ) : (
            <div className="demo-options">
              <p>
                Hardware, network telemetry and tool responses are simulated. Use your microphone or
                keyboard to try “Run diagnostics”, “Check sensors” or “What time is it?”
              </p>
              <p>
                Enable hand tracking in Sensors to use your camera. Point at a panel to highlight
                it, or move and pinch over the model to rotate and zoom.
              </p>
              <h3>Preview assistant state</h3>
              {(
                ["Idle", "Listening", "Thinking", "Tool call", "Speaking", "Interrupted"] as Phase[]
              ).map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    assistant.preview(option);
                    setModal(null);
                  }}
                >
                  {option}
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
          )}
        </Overlay>
      )}
    </div>
  );
}
