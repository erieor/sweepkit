# Structure — Sweepkit

## Repository layout

```
sweepkit/
├── packages/
│   └── scan-engine/            # Shared single-switch scan library
│       ├── src/
│       │   ├── scanner.ts      # Row-column auto-scan logic
│       │   ├── focus.ts        # Visible-focus management
│       │   ├── trigger.ts      # Space / Enter / external-switch input handler
│       │   └── index.ts        # Public API re-exports
│       ├── package.json
│       ├── tsconfig.json
│       └── vite.config.ts
├── apps/
│   ├── talkgrid/               # Communication board app
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── board.ts        # Grid rendering and cell management
│   │   │   ├── speech.ts       # Web Speech API wrapper
│   │   │   ├── storage.ts      # localStorage board persistence
│   │   │   └── editor.ts       # Cell edit UI
│   │   ├── index.html
│   │   ├── package.json
│   │   └── vite.config.ts
│   └── drillcards/             # Flashcard tutor app
│       ├── src/
│       │   ├── main.ts
│       │   ├── deck.ts         # Card deck model and loader
│       │   ├── session.ts      # Show / got it / again state machine
│       │   ├── score.ts        # Scoring and progress tracking
│       │   └── storage.ts      # localStorage deck/score persistence
│       ├── index.html
│       ├── package.json
│       └── vite.config.ts
├── .kiro/
│   ├── steering/
│   │   ├── product.md
│   │   ├── tech.md
│   │   └── structure.md        # (this file)
│   ├── hooks/
│   └── specs/
│       └── sweepkit-mvp/
│           ├── requirements.md
│           ├── design.md
│           └── tasks.md
├── .eslintrc.cjs
├── .prettierrc
├── tsconfig.base.json          # Shared TS config extended by all packages/apps
├── package.json                # Workspace root
└── README.md
```

## Naming conventions

| Item | Convention | Example |
|------|-----------|---------|
| Source files | `kebab-case.ts` | `scan-engine.ts` |
| Exported classes | `PascalCase` | `Scanner` |
| Exported functions | `camelCase` | `startScan()` |
| CSS custom properties | `--sk-*` prefix | `--sk-scan-speed` |
| CSS classes | BEM with `sk-` prefix | `sk-cell`, `sk-cell--active` |
| localStorage keys | `sweepkit.<app>.<key>` | `sweepkit.talkgrid.board` |

## Module boundaries

- `packages/scan-engine` exports a stable public API and has **no knowledge** of Talkgrid or Drillcards.
- `apps/talkgrid` and `apps/drillcards` import from `scan-engine` but never from each other.
- Neither app contains scan or focus logic — that belongs in `scan-engine`.
- Storage helpers are app-local; there is no shared storage module.

## Configuration files

- `tsconfig.base.json` at root defines `strict: true`, `target: "ES2022"`, `moduleResolution: "bundler"`.
- Each package/app extends `tsconfig.base.json` and adds its own `include` paths.
- ESLint config lives at the root; `@typescript-eslint/recommended` rules apply everywhere.
- Prettier config at root; no per-package overrides.

## GitHub Actions

- One workflow per app: `deploy-talkgrid.yml`, `deploy-drillcards.yml`.
- Triggered on push to `main` when files under `apps/<name>/` or `packages/` change.
- Build output deployed to `gh-pages` branch under `/<app-name>/`.
- No secrets required; no server-side steps.

## Adding a new one-switch app

1. Copy the structure of an existing app under `apps/<new-app>/`.
2. Import `Scanner`, `FocusManager`, and `TriggerHandler` from `packages/scan-engine`.
3. Add an entry to the root `package.json` workspaces list.
4. Add a GitHub Actions deploy workflow.
5. Document the app in the root `README.md`.
