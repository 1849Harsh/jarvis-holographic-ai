# J.A.R.V.I.S. · Holographic HUD

**React 19 · TypeScript · Tailwind CSS 4 · Vite 8**  
Free and open-source desktop interface template · [MIT license](LICENSE) · Version 1.0.0

Explore a five-zone voice-assistant display on a true-black canvas. The interface pairs a reactive radial spectrum with a telemetry rail, tool inspector, event log and two-line transcript. Optical mirroring lets you reverse the display for a reflection setup.

**This is a frontend template, not a hosted AI assistant.** It runs without an API key, GPU board or optical rig. The command router handles a small set of examples; it does not call a language model.

[Setup and customization](docs/guide.md) · [Design rules](guidelines/guidelines.md) · [Changes](CHANGELOG.md) · [Third-party notices](THIRD_PARTY_NOTICES.md)

## Run locally

Use Node.js 22.12+ (22 LTS recommended) and [pnpm](https://pnpm.io/installation) 10.34.3. Open the folder containing `package.json`, then run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. In Figma Make, use the managed preview instead of starting a second server. No `.env` file is needed.

### Try it in a minute

1. Choose **Demo → Listening** to preview the core without enabling a microphone.
2. Select the keyboard in the transcript bar, enter `Check sensors` and press Enter. Watch the task advance from processing to completion.
3. Open **Response data** to inspect the result. Drag the board in **3D inspector**, then try its zoom and reset controls.
4. Toggle **Optical mirror** to reverse the entire display. The same button undoes the reflection.

| Feature | What runs |
| --- | --- |
| Audio and transcript | Typed commands, browser-dependent recognition and speech synthesis, microphone FFT and local interruption detection. The demo's speaking waveform and reply timing are simulated, not synchronized TTS samples. |
| Vision | Optional webcam landmark detection in a worker, hover brackets and gesture-based rotation and zoom. Pointer controls work without a camera. |
| Telemetry and tools | Local time and session events are real. Jetson metrics, microphone direction, network latency, VAD indicator, sensor reports and tool progress are examples. |
| Inspector | Procedural SVG projection of a circuit board. No separate `.glb` or CAD file is supplied. |

## Build and deploy

```sh
pnpm typecheck
pnpm build
pnpm preview
```

`pnpm preview` serves the production output locally. Deploy the **contents of `dist/`** to a static HTTPS host, not the source directory. See the [guide](docs/guide.md) for browser permissions, network dependencies and manual checks.

## Source map

| Path | Purpose |
| --- | --- |
| `src/App.tsx` | Layout, system bar, panels, dialogs and transcript |
| `src/useAssistant.ts` | Commands, state transitions, speech and simulated telemetry |
| `src/Core.tsx` | Canvas spectrum and SVG gauges |
| `src/Board.tsx` | Interactive board geometry and projection |
| `src/Camera.tsx`, `src/hand.worker.ts` | Camera permission, gesture mapping and MediaPipe worker |
| `src/index.css` | Colors, typography, responsive layout and reduced motion |

Repository maintainers: `docs/marketplace.md` covers packaging and listing review. The standalone distribution leaves out repository tooling and the Figma Make integration.

## License and community

The project is free to use, modify and redistribute under the [MIT license](LICENSE). Keep the copyright and permission notice with copies or substantial portions of the software. Third-party materials retain their [own terms](THIRD_PARTY_NOTICES.md).

[Report an issue](https://github.com/1849Harsh/jarvis-holographic-ai/issues) or [contribute a change](https://github.com/1849Harsh/jarvis-holographic-ai/blob/main/CONTRIBUTING.md). Do not post raw audio, camera frames, credentials or security reports in public issues.
