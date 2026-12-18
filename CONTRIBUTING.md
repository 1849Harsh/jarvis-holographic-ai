# Contributing

Use a short-lived branch and open a pull request against the default branch. Keep changes focused. For display work, follow the [optical guidelines](guidelines/guidelines.md). Do not present demo telemetry as live data.

1. Install with `pnpm install --frozen-lockfile` using Node 22.12+ and pnpm 10.34.3.
2. Format changed source files with `pnpm format <paths>`. Run `pnpm typecheck` and `pnpm build`.
3. Update the [guide](docs/guide.md) for user-facing changes. Include new distribution files in `scripts/package_source.py` and run `pnpm bundle:source`.
4. Describe the behavior tested, including keyboard fallback and any required device permissions. Use synthetic inputs in examples. Never attach private transcripts, audio or video.

Report security concerns privately as described in [SECURITY.md](SECURITY.md).
