# Sweepkit

A lean open-source template for building single-switch web applications — fully usable with one key, one button, or an external assistive-technology switch, controlled via row-column auto-scan.

## Apps

| App | Description | Local dev | Live |
|-----|-------------|-----------|------|
| **Talkgrid** | Customizable in-browser communication board with Web Speech | `npm run dev:talkgrid` | [https://erieor.github.io/sweepkit/talkgrid/](https://erieor.github.io/sweepkit/talkgrid/) |
| **Drillcards** | One-switch flashcard tutor (show / got it / again) | `npm run dev:drillcards` | [https://erieor.github.io/sweepkit/drillcards/](https://erieor.github.io/sweepkit/drillcards/) |

The project homepage is at [https://erieor.github.io/sweepkit/](https://erieor.github.io/sweepkit/).

## Quick start

```bash
npm install
npm run dev:talkgrid   # http://localhost:5173
npm run dev:drillcards # http://localhost:5174
```

## Build

```bash
npm run build          # builds scan-engine, then both apps
```

## Test

```bash
npm test               # runs scan-engine unit tests (Vitest)
```

## Repo structure

```
sweepkit/
├── packages/scan-engine/   shared single-switch scan library
├── apps/talkgrid/          communication board app
└── apps/drillcards/        flashcard tutor app
```

## Adding a new one-switch app

1. Copy an existing app directory under `apps/<new-app>/`.
2. Import `Scanner` and `ScannerOptions` from `@sweepkit/scan-engine`.
3. Mark interactive elements with `data-scan-row` and `data-scan-cell` attributes.
4. Add the app to the root `package.json` `workspaces` array (already covered by `apps/*`).
5. Add a GitHub Actions deploy workflow (see `.github/workflows/`).
6. Document the app in this README.

## Single-switch contract

Every interactive element must:
- Carry `data-scan-row` and `data-scan-cell` so the scan engine discovers it.
- Have an `aria-label` or visible label.
- Be activatable by Space or Enter (never hover-only).
- Not require simultaneous keypresses.

## License

MIT
