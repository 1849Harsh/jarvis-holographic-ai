# Third-party notices

The source archive supplies dependency declarations and a lockfile, not a copy of `node_modules`. A production build bundles third-party code. Preserve the applicable notices with any redistributed build.

| Runtime dependency | License text |
| --- | --- |
| [React, React DOM and Scheduler](https://github.com/facebook/react) | [MIT](licenses/react.txt) |
| [Lucide React](https://github.com/lucide-icons/lucide), including Feather-derived icons | [ISC and MIT](licenses/lucide.txt) |
| [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe), including its WebAssembly runtime | [Apache 2.0](licenses/Apache-2.0.txt) |

Google Fonts supplies Inter, JetBrains Mono, Orbitron and Rajdhani over the network. The [MediaPipe Hand Landmarker model](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker) downloads separately when tracking starts. Neither the model nor font files are included in the ZIP. Review their respective terms before self-hosting or redistributing them.

The Jetson board view is drawn by code, not a vendor-supplied CAD model. Product names identify demo elements only; no sponsorship or endorsement is implied.
