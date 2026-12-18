# Installation and customization

Start with the [quick start](../README.md#run-locally). Use an up-to-date Chromium-based desktop browser for the widest coverage of optional features. A 1920 × 1080 viewport matches the optical layout. At narrower widths the rails move below the core.

## Input and privacy

- **Keyboard:** `Run diagnostics`, `Check sensors` and `What time is it?` work without granting any permissions. Unrecognized input displays the example commands. Escape leaves command entry.
- **Voice:** the speaker control toggles playback. The microphone control starts a browser permission request. Speech recognition support varies by OS, browser and network. The browser may send speech to its own provider; use keyboard input if this is unacceptable. Playback can be interrupted locally while the mic is active. This is not server-side generation cancellation.
- **Camera:** select **Sensors → Hand tracking → Enable**. Point at a panel to highlight it. Move the index finger over the wireframe to rotate, or vary thumb-to-index distance to zoom. Select the same control to stop capture. Camera frames are processed in the browser, not uploaded by this app.
- **Network:** CSS requests Google Fonts from `fonts.googleapis.com` and `fonts.gstatic.com`. On camera activation, the worker requests the hand model from `storage.googleapis.com`. The build includes the vision runtime but not the model. Network access is also required for package installation.
- **Session:** transcript and events are held in memory and reset on reload. There is no account service, recording archive or telemetry server.

## Adapt the interface

| To change | Edit | Check afterward |
| --- | --- | --- |
| Display name | Header and transcript in `src/App.tsx`, HTML title in `index.html`, name in `README.md` and `package.json` | Header fit and mirrored placement |
| Accent, contrast or spacing | `:root` variables in `src/index.css`; adjust canvas stroke colors separately in `src/Core.tsx` | Preserve `#000000` for reflected displays |
| Example data | `telemetry` and `tools` in `src/useAssistant.ts` | Update both the text reply and the data drawer |
| Command matching | `submit` in `src/useAssistant.ts` | Exercise matched and unmatched input, then interrupt a pending task |
| Inspector | Projected parts in `src/Board.tsx` and the asset label in `src/App.tsx` | Rotation, zoom limits and reset |

To add live services, replace sample values and timers with validated measurements and real completion events. Keep the demo label until simulated signals are removed. `data-source` attributes describe intended fields, not active subscriptions. Never embed private service keys in client code or `VITE_*` variables.

## Deployment checklist

1. Run `pnpm typecheck` and `pnpm build`. Test the resulting `dist/` with `pnpm preview`; opening `index.html` directly from disk will not work.
2. Use HTTPS or localhost. Serve `.wasm` as `application/wasm` and JavaScript workers as JavaScript. Keep hashed assets together. The standalone Vite config uses relative paths for static hosting.
3. If embedding, use a trusted origin and explicitly permit camera and microphone only where needed. A parent frame can block these permissions even when a user accepts the browser prompt.
4. Test keyboard-only interaction with permissions denied. If voice recognition fails, type the same command. If hand tracking shows **Unavailable**, check site permissions, camera use by other tabs and model download access.
5. Test on the target display. Toggle the mirror twice, inspect boundaries for clipping and verify high contrast. No frame-rate, optical-quality or response-time guarantee is implied.

Before distributing a compiled build, review the [third-party notices](../THIRD_PARTY_NOTICES.md) and include any required license texts alongside the deployed assets.
