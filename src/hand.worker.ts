/// <reference types="vite/client" />
import { HandLandmarker } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_module_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url";

async function start() {
  const tracker = await HandLandmarker.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      },
      numHands: 1,
      runningMode: "VIDEO",
    },
  );
  self.onmessage = ({ data: frame }: MessageEvent<ImageBitmap>) => {
    try {
      const hand = tracker.detectForVideo(frame, performance.now()).landmarks[0];
      if (!hand) return self.postMessage(null);
      const { x, y } = hand[8];
      const spread = Math.hypot(x - hand[4].x, y - hand[4].y);
      self.postMessage({ x: 1 - x, y, spread });
    } finally {
      frame.close();
    }
  };
  self.postMessage(null);
}
start().catch(() => self.postMessage("error"));
