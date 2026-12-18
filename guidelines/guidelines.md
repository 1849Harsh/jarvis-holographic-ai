# J.A.R.V.I.S. optical HUD

- Design for a 1920 × 1080 OLED with a 48px optical inset, an 8px spacing rhythm and a pure `#000000` void. Use flex and grid for auto layout; reserve overlaid layers for the radial core.
- Use `--hud-cyan` for active signal, `--hud-line` for 1px chamfered edges, `--hud-text` for primary text, `--hud-amber` for warnings and `--hud-alert` for faults. No panel fills, background gradients, text glows or drop shadows. Only active indicators and the core emit light.
- Use geometric headings and JetBrains Mono for telemetry (12px minimum) and transcripts (14px minimum). Keep the two-line transcript height independent of updates.
- Keep the header, compute/sensor/event rail, neural core, tool/asset drawer and transcript aligned in both normal and reflected views. Show brackets on hover and focus. Respect reduced motion.
- Keep simulated signals labeled as demo data. Never represent mock measurements as device readings. Component `data-source` attributes document intended telemetry and orchestration keys.
