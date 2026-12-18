import { useEffect, useState } from "react";
import { Hand, Video, VideoOff, TriangleAlert } from "lucide-react";

type Point = { x: number; y: number; spread: number };

export default function Camera({ log }: { log: (event: string) => void }) {
  const [active, setActive] = useState(false);
  const [state, setState] = useState("Enable");
  useEffect(() => {
    if (!active) return;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    let stream: MediaStream | undefined;
    let worker: Worker | undefined;
    let timer = 0;
    let disposed = false;
    let last: Point | null = null;
    let hovered: Element | null = null;
    const clear = () => {
      disposed = true;
      clearTimeout(timer);
      hovered?.removeAttribute("data-hover");
      worker?.terminate();
      stream?.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    };
    const fail = () => {
      if (disposed) return;
      clear();
      setState("Unavailable");
      setActive(false);
      log("Camera unavailable");
    };
    async function frame() {
      try {
        const bitmap = await createImageBitmap(video);
        if (disposed) bitmap.close();
        else worker?.postMessage(bitmap, [bitmap]);
      } catch {
        fail();
      }
    }
    async function track() {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, frameRate: 30 },
      });
      if (disposed) {
        clear();
        return;
      }
      video.srcObject = stream;
      stream.getVideoTracks()[0].onended = fail;
      await video.play();
      if (disposed) return;
      worker = new Worker(new URL("./hand.worker.ts", import.meta.url), { type: "module" });
      worker.onerror = fail;
      worker.onmessage = ({ data }: MessageEvent<Point | null | "error">) => {
        if (data === "error") {
          fail();
          return;
        }
        setState(data ? "Locked" : "Searching");
        hovered?.removeAttribute("data-hover");
        if (data) {
          const x = last ? last.x * 0.65 + data.x * 0.35 : data.x;
          const y = last ? last.y * 0.65 + data.y * 0.35 : data.y;
          const target = document.elementFromPoint(x * innerWidth, y * innerHeight);
          hovered = target?.closest(".frame") ?? null;
          hovered?.setAttribute("data-hover", "");
          const board = target?.closest(".board");
          if (board && last) {
            const sign = board.closest(".mirrored") ? -1 : 1;
            board.dispatchEvent(
              new CustomEvent("handmove", {
                detail: { angle: sign * (x - last.x) * 8, zoom: data.spread - last.spread },
              }),
            );
          }
          last = { x, y, spread: data.spread };
        } else last = null;
        timer = window.setTimeout(frame, 33);
      };
    }
    track().catch(fail);
    return clear;
  }, [active, log]);
  const label = active ? "Disable camera" : "Enable camera for hand tracking";
  return (
    <button
      className="camera"
      data-source="hand.locked hand.cursor_xy"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={() => {
        setState(active ? "Enable" : "Starting");
        setActive(!active);
        log(active ? "Camera off" : "Camera requested");
      }}
    >
      <span>
        <Hand />
        Hand tracking
      </span>
      <b className="lock">
        {state === "Unavailable" ? <TriangleAlert /> : active ? <Video /> : <VideoOff />}
        {state}
      </b>
    </button>
  );
}
