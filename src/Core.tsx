import { memo, useEffect, useRef } from "react";

export type Phase = "Idle" | "Listening" | "Thinking" | "Tool call" | "Speaking" | "Interrupted";

const tau = Math.PI * 2;

function arc(radius: number, from: number, to: number) {
  const coords = (d: number) =>
    `${radius * Math.cos((d * tau) / 360)} ${radius * Math.sin((d * tau) / 360)}`;
  return `M${coords(from)} A${radius} ${radius} 0 0 1 ${coords(to)}`;
}

const Gauge = memo(function Gauge() {
  return (
    <svg
      className="gauge"
      viewBox="-300 -300 600 600"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle r="266" opacity=".42" />
      <circle r="246" opacity=".32" />
      <circle r="238" strokeDasharray="1 5" opacity=".65" />
      <circle r="123" opacity=".38" />
      <circle r="116" strokeDasharray="1 4" opacity=".68" />
      <circle r="109" opacity=".22" />
      {Array.from({ length: 240 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${1.5 * i})`}
          d={`M251 0h${i % 10 === 0 ? 12 : i % 2 === 0 ? 8 : 4}`}
          strokeWidth={i % 10 === 0 ? 2 : 1}
          opacity={i % 10 === 0 ? 1 : i % 2 === 0 ? 0.7 : 0.44}
        />
      ))}
      {[0, 90, 180, 270].map((angle) => (
        <g transform={`rotate(${angle})`} key={angle}>
          <path d={arc(276, 4, 86)} opacity=".45" />
          <path d={arc(282, 30, 60)} opacity=".42" strokeDasharray="1 6" />
          <path d={arc(272, 5, 23) + arc(272, 67, 85)} strokeWidth="4" />
          <path d={arc(272, 24, 26) + arc(272, 64, 66)} strokeWidth="4" opacity=".65" />
          <path d={arc(267, 36, 54)} strokeWidth="2" />
          <path d={arc(246, -6, 6)} strokeWidth="4" />
          <path d={arc(242, 19, 42) + arc(242, 48, 71)} strokeWidth="2" opacity=".65" />
          <path d={arc(122, 12, 41) + arc(122, 49, 78)} strokeWidth="2" opacity=".84" />
          <path d="M273 0l10 -6v12Z" stroke="none" fill="currentColor" />
          <path d="M288 0h10M258 0h10M113 0h14" />
          <circle cx="270" r="2" fill="white" className="beacon" />
          <g transform="rotate(45)">
            <path d="M262 0h22M244 0h6" />
            <circle cx="267" r="3" fill="#000" />
          </g>
        </g>
      ))}
    </svg>
  );
});

// Polar ribbons share an amplitude envelope with the central spectrum.
function useSpectrum(phase: Phase, analyser: AnalyserNode | null) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bins = new Uint8Array(analyser?.frequencyBinCount ?? 0);
    const count = 480;
    const x = Array.from({ length: count + 1 }, (_, i) => Math.cos((i * tau) / count));
    const y = Array.from({ length: count + 1 }, (_, i) => Math.sin((i * tau) / count));
    const radii = new Float32Array(count + 1);
    const bands = new Float32Array(count + 1);
    const busy = phase === "Thinking" || phase === "Tool call";
    const white = phase === "Listening" || phase === "Interrupted";
    const quiet = phase === "Idle" || phase === "Interrupted";
    let frame = 0;
    let previous = 0;
    const draw = (time: number) => {
      if (!reduce && !quiet) frame = requestAnimationFrame(draw);
      if (time - previous < 15 && previous) return;
      previous = time;
      const t = time * 0.001;
      analyser?.getByteFrequencyData(bins);
      const strength = quiet
        ? 0.08
        : busy
          ? 0.34
          : analyser
            ? 0.4 + bins[4] / 340
            : 0.86 + 0.14 * Math.sin(t * 3);
      ctx.setTransform(2, 0, 0, 2, 600, 600);
      ctx.clearRect(-300, -300, 600, 600);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = white ? "#78deff" : "#00dfff";
      ctx.fillStyle = white ? "#a0edff" : "#00eeff";

      for (let i = 0; i <= count; i++) {
        const a = (i * tau) / count;
        const j = Math.min(i, count - i);
        const level = analyser
          ? bins[Math.floor(j / 4)] / 255
          : 0.38 +
            0.26 * Math.sin(a * 13 + t * 3) +
            0.19 * Math.sin(a * 27 - t * 5) +
            0.15 * Math.cos(a * 73 + t * 6);
        radii[i] =
          180 + strength * (13 * Math.sin(a * 4 + t * 0.9) + 9 * Math.cos(a * 7 - t * 0.8));
        bands[i] = 8 + strength * (13 + 8 * Math.cos(a * 5 + t) + level * 12);
        const bar = 2 + (12 + 16 * Math.sin(i * 4) ** 2) * Math.abs(level) * strength;
        ctx.globalAlpha = 0.25 + Math.abs(level) * 0.5;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x[i] * 132, y[i] * 132);
        ctx.lineTo(x[i] * (132 + bar), y[i] * (132 + bar));
        ctx.stroke();
      }

      // Interleaved strands and point samples, not an opaque glow layer.
      for (let k = 0; k < 50; k++) {
        const u = k / 49;
        const dotted = k % 3 === 0;
        ctx.lineWidth = k % 12 === 0 ? 1.45 : 0.74;
        ctx.globalAlpha = dotted ? 0.64 : k % 12 === 0 ? 0.55 : 0.16;
        ctx.strokeStyle = white ? "#83dfff" : k < 20 ? "#007bff" : "#00eafa";
        ctx.beginPath();
        for (let i = 0; i <= count; i++) {
          const a = (i * tau) / count;
          const spread =
            Math.sin(3 * a + 5 * u - t * 0.74) * 0.67 + Math.cos(6 * a - 3 * u + t * 0.57) * 0.42;
          const r =
            radii[i] + bands[i] * spread + 14 * (u - 0.5) + 3 * Math.cos(11 * a + 8 * u + t);
          if (dotted) {
            if (i % 2 === 0) {
              const dotR = r + strength * (7 + 16 * u) * Math.sin(i * 27 + k * 7 + t * 0.9);
              const size = k % 4 === 0 ? 1.55 : 0.95;
              ctx.fillRect(x[i] * dotR, y[i] * dotR, size, size);
            }
          } else ctx.lineTo(x[i] * r, y[i] * r);
        }
        if (!dotted) ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.strokeStyle = white ? "#b7faff" : "#00f0ff";
      for (let i = -12; i <= 12; i++) {
        const f = analyser
          ? bins[Math.abs(i) * 2] / 255
          : (0.5 + 0.5 * Math.cos(i * 1.38 - t * 3)) * (0.75 + 0.25 * Math.sin(t * 4 + i * 0.6));
        const h = 1.5 + (1 - Math.abs(i) / 13) * strength * (5 + f * 26);
        ctx.beginPath();
        ctx.moveTo(i * 5, -29 - h);
        ctx.lineTo(i * 5, -29 + h);
        ctx.stroke();
      }
      ctx.lineCap = "butt";
    };
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [analyser, phase]);
  return ref;
}

export default function Core({ phase, analyser }: { phase: Phase; analyser: AnalyserNode | null }) {
  const canvas = useSpectrum(phase, analyser);
  return (
    <div className="stage" data-source="assistant.state voice.fft">
      <div className="core" data-phase={phase}>
        <Gauge />
        <canvas ref={canvas} width="1200" height="1200" aria-hidden="true" />
        <div className="core-label" role="status">
          <strong>{phase === "Tool call" ? "Thinking" : phase}</strong>
          <span>Neural core</span>
        </div>
      </div>
    </div>
  );
}
