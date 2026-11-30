# Tech — Sweepkit

## Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Language | TypeScript (strict) | Type safety across template and apps |
| Bundler | Vite | Fast HMR, straightforward static output, minimal config |
| Framework | Vanilla TS or Preact (per app) | No heavy runtime; Preact only if component complexity warrants it |
| Styling | CSS custom properties + BEM | No build-time CSS processor required; theming via variables |
| Speech | Web Speech API (`speechSynthesis`) | Built into modern browsers; zero cost; no backend |
| Storage | `localStorage` | No backend; no accounts; works offline |
| Testing | Vitest + jsdom | Co-located with Vite; lightweight |
| Linting | ESLint + `@typescript-eslint` | Consistent code quality |
| Formatting | Prettier | Uniform style |

## Repo layout

```
sweepkit/
├── packages/
│   └── scan-engine/        # Shared scan/focus library (the "template")
├── apps/
│   ├── talkgrid/           # Communication board app
│   └── drillcards/         # Flashcard tutor app
├── .kiro/
│   ├── steering/           # product.md, tech.md, structure.md
│   ├── hooks/              # Automation hooks
│   └── specs/              # Feature specs
└── package.json            # Workspace root (npm workspaces or pnpm)
```

## Key technical constraints

- **No backend.** All data lives in `localStorage`. Apps must work when served from a CDN or `file://`.
- **No paid APIs.** `speechSynthesis` is the only speech API permitted.
- **Static deploy.** `vite build` output must be deployable to GitHub Pages with no server-side rendering.
- **Accessibility first.** Every interactive element must be reachable via keyboard (`Tab` or scan). `role`, `aria-label`, and visible focus outlines are required, not optional.
- **Single-switch contract.** The scan engine must accept Space, Enter, and a configurable keycode (for external switch adapters that map to a USB HID key). No feature may require simultaneous keypresses or mouse hover.

## Accessibility baseline
- WCAG 2.1 AA minimum.
- Visible focus indicator with at least 3:1 contrast ratio against adjacent colours.
- All scan highlights must be visible without relying on colour alone (e.g. border + background change).
- `prefers-reduced-motion` respected — scan highlight transitions must not animate if the user has this set.

## Browser targets
Evergreen Chrome, Firefox, Safari, Edge. Web Speech API availability is a progressive enhancement; apps degrade gracefully when it is absent.

## Versioning & releases
Semantic versioning on the `scan-engine` package. Apps use a date-based version (`YYYY.MM.DD`). Git tags trigger GitHub Actions to build and deploy each app to its own GitHub Pages path.
