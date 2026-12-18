# Sharing the free, open-source template

## Listing draft

**Title:** Holographic Voice HUD — React & TypeScript UI Template  
**Price:** Free · **License:** [MIT](../LICENSE)  
**Source:** https://github.com/1849Harsh/jarvis-holographic-ai  
**Category:** Web templates / dashboards / interactive interfaces  
**Search terms:** voice UI, holographic dashboard, audio visualizer, gesture control, OLED, React

Build an interactive assistant display with a radial audio visualizer, a rotatable wireframe inspector and a mirrored layout for reflective installations. Explore the interface using the keyboard, or opt into microphone and webcam controls on supported browsers. The package includes editable TypeScript and CSS, a standalone Vite configuration, a locked dependency tree and setup documentation.

**Scope:** A frontend demo with example commands and simulated telemetry. No hosted assistant, LLM service, WebRTC infrastructure, hardware drivers, physical equipment, editable Figma design file or standalone 3D asset is included. Network access is needed for setup, web fonts and the optional tracking model. Browser speech services vary by platform.

## Create the deliverable

Use the tool versions in `.mise.toml` plus Python 3.10+ (standard library only). From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
pnpm bundle:source
```

`releases/` contains a versioned ZIP and a SHA-256 sidecar. Check the digest with `sha256sum -c *.sha256` from that directory on Linux. The ZIP is the source deliverable; `dist/` is a preview build. Do not send a repository export as a substitute.

`scripts/package_source.py` copies explicitly listed source and documentation files, substitutes `scripts/standalone.vite.ts` for the Make-specific Vite configuration and removes the repository-only packaging command. It excludes `.git`, `.github`, `.figma`, local environment files, generated builds and installed dependencies. Keep the file list up to date when adding modules.

To enable GitHub Actions, move the [Verify source template](verify.yml) to `.github/workflows/verify.yml` with a workflow-authorized GitHub account and commit the change. The workflow checks both the project and an extracted package. Successful non-PR runs retain the ZIP and checksum inside the `standalone-source` artifact, not a public release.

## Release checklist

- Include the MIT license and third-party notices. Link to the source repository and choose a listing that respects users' open-source rights.
- Review third-party branding, icon, library, font and model terms. Do not imply an official affiliation.
- Set the package version and update the changelog. Keep the listing, feature limits and actual source in sync.
- Extract the ZIP into an empty directory. Install from the lockfile, type-check, build and follow the [manual checks](guide.md#deployment-checklist) on supported devices.
- Capture permission-safe previews of the desktop, data drawer and mobile layout. Label demo values and document browser requirements.
- Attach the standalone ZIP and checksum to a tagged release. Publishing a GitHub repository does not create a marketplace listing.
