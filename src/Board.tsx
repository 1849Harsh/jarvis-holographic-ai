import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, Rotate3D } from "lucide-react";

export default function Board() {
  const [rotation, setRotation] = useState(-0.58);
  const [scale, setScale] = useState(1);
  const anchor = useRef(0);
  const board = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = board.current!;
    const move = (e: Event) => {
      const { angle, zoom } = (e as CustomEvent).detail;
      setRotation((r) => r + angle);
      setScale((v) => Math.max(0.6, Math.min(2, v + zoom * 3)));
    };
    svg.addEventListener("handmove", move);
    return () => svg.removeEventListener("handmove", move);
  }, []);
  const c = Math.cos(rotation);
  const s = Math.sin(rotation);
  function project(x: number, y: number, z: number) {
    return `${(x * c - y * s).toFixed(1)},${((x * s + y * c) * 0.48 - z).toFixed(1)}`;
  }
  const parts: { d: number; paths: string[]; bright: boolean }[] = [];
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    height: number,
    bright = false,
  ) {
    const side = c > 0 ? y + h : y;
    const end = s > 0 ? x + w : x;
    const rect = (level: number) =>
      `M${project(x, y, level)}L${project(x + w, y, level)} ${project(x + w, y + h, level)} ${project(x, y + h, level)}Z`;
    const top = z + height;
    parts.push({
      d: (x + w / 2) * s + (y + h / 2) * c,
      bright,
      paths: [
        `M${project(x, side, z)}L${project(x + w, side, z)} ${project(x + w, side, top)} ${project(x, side, top)}Z`,
        `M${project(end, y, z)}L${project(end, y + h, z)} ${project(end, y + h, top)} ${project(end, y, top)}Z`,
        rect(top),
      ],
    });
  }
  // PCB, connectors, heat sink and GPIO pins in board-local coordinates.
  box(-92, -61, 0, 184, 122, 5, true);
  const pcb = parts.pop()!;
  box(-40, -38, 6, 99, 75, 6, true);
  for (let i = 0; i < 20; i++) box(-38 + i * 4.9, -36, 12, 2.4, 71, 18, true);
  for (let i = 0; i < 4; i++) {
    const yy = -50 + i * 26;
    box(-96, yy, 5, 34, 21, 20, true);
    box(-97, yy + 2, 8, 1, 17, 6);
    box(-97, yy + 2, 17, 1, 17, 6);
  }
  box(-37, -57, 5, 72, 10, 4);
  for (let i = 0; i < 20; i++) {
    box(-36 + i * 3.5, -54, 9, 1.3, 1.3, 7);
    box(-36 + i * 3.5, -50, 9, 1.3, 1.3, 7);
  }
  for (let i = 0; i < 9; i++) {
    box(-45 + i * 13, 43, 5, 8, 10, 3);
    box(68, -41 + i * 10, 5, 14, 6, 4);
    box(-57, -44 + i * 11, 5, 8, 7, 6);
  }
  parts.sort((a, b) => a.d - b.d);
  return (
    <>
      <svg
        ref={board}
        className="board"
        viewBox="-155 -86 310 172"
        role="img"
        aria-label="Rotatable Jetson Orin Nano wireframe"
        onPointerDown={(e) => {
          anchor.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const delta = e.clientX - anchor.current;
          anchor.current = e.clientX;
          setRotation((r) => r + delta * 0.015);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight")
            setRotation((r) => r + (e.key === "ArrowLeft" ? -0.15 : 0.15));
        }}
        tabIndex={0}
      >
        <g stroke="currentColor" fill="none">
          {Array.from({ length: 23 }, (_, i) => (
            <path
              key={i}
              opacity={0.22 * (1 - Math.abs(i - 11) / 12)}
              strokeWidth=".6"
              d={`M-160 ${i * 14 - 220}l320 164 M160 ${i * 14 - 220}l-320 164`}
            />
          ))}
          <path d="M-150 -60v-12h12 M150 -60v-12h-12 M-150 60v12h12 M150 60v12h-12" opacity=".68" />
          <g transform={`translate(0 12) scale(${scale})`} strokeWidth=".82" strokeLinejoin="round">
            {[pcb, ...parts].map(({ paths, bright }, i) => (
              <g key={i} stroke={bright ? "#00edff" : "#00adcf"}>
                {paths.map((d, j) => (
                  <path key={j} d={d} fill={j === 2 ? "#003846" : "#00131c"} fillOpacity=".89" />
                ))}
              </g>
            ))}
          </g>
        </g>
      </svg>
      <div className="board-controls flex items-center gap-2">
        <Rotate3D size={17} />
        <span className="mr-auto">Drag to rotate</span>
        <button
          aria-label="Zoom out"
          disabled={scale <= 0.6}
          onClick={() => setScale((v) => Math.max(0.6, +(v - 0.2).toFixed(1)))}
        >
          <Minus />
        </button>
        <span>{scale.toFixed(1)}×</span>
        <button
          aria-label="Zoom in"
          disabled={scale >= 2}
          onClick={() => setScale((v) => Math.min(2, +(v + 0.2).toFixed(1)))}
        >
          <Plus />
        </button>
        <button
          aria-label="Reset view"
          onClick={() => {
            setScale(1);
            setRotation(-0.58);
          }}
        >
          <RotateCcw />
        </button>
      </div>
    </>
  );
}
