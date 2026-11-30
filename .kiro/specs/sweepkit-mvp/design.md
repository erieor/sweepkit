# Design — Sweepkit MVP

## 1. Monorepo structure

The repo uses npm workspaces. The root `package.json` declares two workspace globs: `packages/*` and `apps/*`. There are no cross-app imports; each app only imports from `packages/scan-engine`.

```
sweepkit/
├── packages/scan-engine/   ← shared library
├── apps/talkgrid/          ← communication board
└── apps/drillcards/        ← flashcard tutor
```

Each package/app is an independent Vite project with its own `vite.config.ts`, `tsconfig.json` (extending `tsconfig.base.json`), and `package.json`.

---

## 2. `packages/scan-engine`

### 2.1 Module breakdown

| File | Responsibility |
|------|---------------|
| `src/trigger.ts` | Listens for `keydown`; filters to configured trigger keys; suppresses key-repeat; fires a callback. |
| `src/focus.ts` | Tracks which element is currently highlighted; applies/removes the `sk-focused` CSS class; reads `--sk-focus-*` custom properties for style. |
| `src/scanner.ts` | Owns the scan interval timer; manages two-phase state (row scan → cell scan); calls `FocusManager` and `TriggerHandler`; exposes the public lifecycle API. |
| `src/index.ts` | Re-exports `Scanner`, `ScannerOptions`, and nothing else. |

### 2.2 Two-phase scan state machine

```
        ┌─────────────────────────────────────────┐
        │              IDLE (stopped)              │
        └────────────────┬────────────────────────┘
                         │ start()
                         ▼
        ┌─────────────────────────────────────────┐
   ┌──► │  ROW_SCAN  — highlights one row group   │
   │    │  per interval tick; wraps at last row   │
   │    └────────────────┬────────────────────────┘
   │                     │ trigger fired (row selected)
   │                     ▼
   │    ┌─────────────────────────────────────────┐
   │    │  CELL_SCAN — highlights one cell per    │
   │    │  tick within the selected row           │
   │    └──────┬──────────────────┬───────────────┘
   │           │ trigger fired    │ row wraps without
   │           │ (cell selected)  │ trigger (timeout)
   │           ▼                  │
   │    onActivate(element)       │
   │           │                  │
   └───────────┴──────────────────┘
                 returns to ROW_SCAN
```

`reset()` moves back to `IDLE` and clears the interval. `stop()` pauses without clearing state so `start()` can resume.

### 2.3 `ScannerOptions` interface

```ts
interface ScannerOptions {
  /** Milliseconds between scan steps. Default: 1000. */
  scanIntervalMs?: number;
  /** Key codes that count as a switch press. Always includes 'Space' and 'Enter'. */
  triggerKeys?: string[];
  /** Called with the activated element when the user selects a cell. */
  onActivate: (element: HTMLElement) => void;
}
```

`Scanner` constructor signature: `new Scanner(container: HTMLElement, options: ScannerOptions)`.

The engine discovers scannable elements by querying `container` for `[data-scan-row]` attributes to form rows, then `[data-scan-cell]` within each row for cells. Apps mark up their DOM; the engine never constructs DOM itself.

### 2.4 Focus CSS contract

The engine adds and removes a single class `sk-focused` on the current element. All visual styling lives in the consuming app's CSS:

```css
/* Apps set these; engine reads nothing from JS */
:root {
  --sk-focus-outline: 3px solid #005fcc;
  --sk-focus-bg: #e8f0fe;
}

.sk-focused {
  outline: var(--sk-focus-outline);
  background-color: var(--sk-focus-bg);
  /* Transition only when motion is allowed */
  transition: background-color 0.15s ease;
}

@media (prefers-reduced-motion: reduce) {
  .sk-focused {
    transition: none;
  }
}
```

The engine adds `sk-row-focused` to the row group element during the ROW_SCAN phase and `sk-focused` to the individual cell during CELL_SCAN. This lets apps style row and cell highlights differently.

### 2.5 Key-repeat suppression

`TriggerHandler` sets a `boolean` flag `_pressing` on `keydown`. It fires the callback only when `_pressing` is `false`, then sets it to `true`. On `keyup` for the same key it resets to `false`. This prevents the browser's key-repeat from firing multiple activations.

---

## 3. `apps/talkgrid`

### 3.1 Module breakdown

| File | Responsibility |
|------|---------------|
| `src/board.ts` | Owns the board data model (`BoardCell[]`); renders the grid DOM; delegates scan markup. |
| `src/speech.ts` | Wraps `speechSynthesis`; detects availability; exposes `speak(text)` and `isAvailable()`. |
| `src/editor.ts` | Renders the edit panel for a single cell; fires a callback with the updated cell on save. |
| `src/storage.ts` | `load()` / `save(board)` using the key `sweepkit.talkgrid.board`. |
| `src/main.ts` | Wires everything: creates `Scanner`, handles `onActivate`, mounts settings toolbar. |

### 3.2 Data model

```ts
interface BoardCell {
  id: string;        // stable UUID
  label: string;     // spoken text and display text
  symbol: string;    // emoji or short symbol, may be empty
}

interface BoardState {
  cols: number;      // 2–8
  cells: BoardCell[];
}
```

Serialised as JSON to `localStorage` under key `sweepkit.talkgrid.board`.

### 3.3 DOM layout and scan markup

```html
<main id="board-container">
  <div class="sk-row" data-scan-row="0">
    <button class="sk-cell" data-scan-cell aria-label="Hello">
      <span class="sk-cell__symbol">👋</span>
      <span class="sk-cell__label">Hello</span>
    </button>
    <!-- more cells -->
  </div>
  <!-- more rows -->
</main>

<aside id="settings-bar">
  <button data-scan-row="settings" data-scan-cell aria-label="Edit cell">Edit</button>
  <button data-scan-row="settings" data-scan-cell aria-label="Reset board">Reset</button>
  <label>
    Columns
    <input type="range" min="2" max="8" data-scan-row="settings" data-scan-cell aria-label="Column count" />
  </label>
</aside>
```

The settings bar forms its own scan row so the user can reach it via row-column navigation without it mixing with board cells.

### 3.4 Activation flow

1. `Scanner.onActivate` receives the activated `<button>`.
2. `main.ts` reads `data-action` attribute to decide: speak, open editor, change columns, or reset.
3. For speak: `speech.speak(cell.label)`.
4. For edit: `editor.open(cell)` renders an overlay panel; on save, `board.updateCell(id, patch)` → `storage.save()` → re-render.

### 3.5 Edit panel accessibility

The edit panel is a `<dialog>` element. Opening it pauses the scan (`scanner.stop()`). The panel contains a text input for label and one for symbol, plus Save and Cancel buttons. All are reachable by Tab. On close, `scanner.start()` resumes. The dialog traps focus while open.

### 3.6 Speech degradation

`speech.isAvailable()` returns `typeof window.speechSynthesis !== 'undefined'`. If `false`, a `<div role="alert">` banner is shown at page load: *"Speech is not available in this browser. Cells will still highlight when activated."* The banner is dismissible.

---

## 4. `apps/drillcards`

### 4.1 Module breakdown

| File | Responsibility |
|------|---------------|
| `src/deck.ts` | Defines `Card` and `Deck` types; loads a deck from a bundled JSON import. |
| `src/session.ts` | State machine for a study session: manages queue, tracks attempts per card, fires state transitions. |
| `src/score.ts` | Computes and serialises session results; loads last result from `localStorage`. |
| `src/storage.ts` | `saveScore(result)` / `loadLastScore()` using key `sweepkit.drillcards.lastscore`. |
| `src/main.ts` | Mounts the UI; creates `Scanner`; maps `onActivate` to session actions. |

### 4.2 Data model

```ts
interface Card {
  front: string;   // prompt shown first
  back: string;    // answer revealed on first activation
}

interface Deck {
  id: string;
  title: string;
  cards: Card[];
}

type SessionState =
  | { phase: 'front';   card: Card }
  | { phase: 'back';    card: Card }
  | { phase: 'summary'; result: SessionResult };

interface SessionResult {
  total: number;
  firstAttemptCorrect: number;
  repetitions: number;
  completedAt: string; // ISO timestamp
}
```

Deck JSON files live at `apps/drillcards/src/decks/*.json` and are imported statically at build time — no runtime fetch.

### 4.3 Session state machine

```
      ┌──────────┐
      │  FRONT   │◄─────────────────────────────┐
      │(show prompt)                             │
      └────┬─────┘                               │
           │ activation (reveal)                 │
           ▼                                     │
      ┌──────────┐                               │
      │   BACK   │                               │
      │(show answer + Got it / Again)            │
      └────┬──────────────┬────────────────────  │
           │ "Got it"     │ "Again"               │
           ▼              ▼                       │
      advance          re-queue card              │
      to next          at end of queue            │
      card             │                          │
           │           └──────────────────────────┘
           │ (all cards done)
           ▼
      ┌──────────────┐
      │   SUMMARY    │
      │(score + restart)
      └──────────────┘
```

`session.ts` exports `SessionMachine` with methods `reveal()`, `gotIt()`, `again()`, `restart()`, and a `state` getter. It never touches the DOM; `main.ts` reads the state and re-renders.

### 4.4 Scan layout per phase

**FRONT phase** — one scannable element:

```html
<div id="card-container">
  <div class="sk-row" data-scan-row="0">
    <button class="dc-card dc-card--front" data-scan-cell aria-label="Reveal answer">
      <p class="dc-card__front">What is photosynthesis?</p>
    </button>
  </div>
</div>
```

One button, one activation → `reveal()`.

**BACK phase** — two scannable elements in one row:

```html
<div class="sk-row" data-scan-row="0">
  <button class="dc-btn dc-btn--got-it" data-scan-cell aria-label="Got it">✓ Got it</button>
  <button class="dc-btn dc-btn--again"  data-scan-cell aria-label="Again">↩ Again</button>
</div>
```

Row scan lands on the row; cell scan offers Got it then Again.

**SUMMARY phase** — one scannable element:

```html
<div class="sk-row" data-scan-row="0">
  <button class="dc-btn dc-btn--restart" data-scan-cell aria-label="Start again">Start again</button>
</div>
```

### 4.5 Scoring logic

```
firstAttemptCorrect  = count of cards where gotIt() was called without a prior again() for that card
repetitions          = total again() calls across the session
total                = deck.cards.length
```

`session.ts` tracks a `Map<cardId, attemptedAgain: boolean>` to determine first-attempt status.

---

## 5. Shared CSS architecture

Both apps import a shared base stylesheet from `packages/scan-engine/src/scan.css` (distributed as a plain CSS file alongside the JS). This file defines:

- The `--sk-*` custom property defaults.
- The `.sk-focused` and `.sk-row-focused` rules with `prefers-reduced-motion` guard.

Each app then provides its own `app.css` that overrides `--sk-*` variables for its visual theme and adds all app-specific layout styles. Neither app shares a CSS file with the other.

---

## 6. Build and deploy

### 6.1 Per-app Vite config

Each app sets `base` to its GitHub Pages sub-path:

```ts
// apps/talkgrid/vite.config.ts
export default defineConfig({
  base: '/talkgrid/',
  build: { outDir: 'dist' },
});
```

### 6.2 GitHub Actions (one workflow per app)

```
on:
  push:
    branches: [main]
    paths:
      - 'apps/talkgrid/**'
      - 'packages/scan-engine/**'

jobs:
  deploy:
    steps:
      - checkout
      - setup node + npm ci
      - npm run build --workspace=apps/talkgrid
      - deploy dist/ to gh-pages branch under /talkgrid/
```

The Drillcards workflow mirrors this with its own paths filter.

---

## 7. Deck JSON format (documentation for contributors)

```json
{
  "id": "basic-biology",
  "title": "Basic Biology",
  "cards": [
    { "front": "What is photosynthesis?", "back": "The process plants use to convert light into food." },
    { "front": "What is a cell?",          "back": "The basic structural and functional unit of life." }
  ]
}
```

To add a deck: drop a `.json` file into `apps/drillcards/src/decks/`, import it in `deck.ts`, and add it to the `DECKS` array. No other files need to change.

---

## 8. Requirements traceability

| Requirement | Design element |
|-------------|---------------|
| REQ-SE-01 | §2.2 two-phase state machine |
| REQ-SE-02 | `ScannerOptions.scanIntervalMs` (§2.3) |
| REQ-SE-03 | Wrap-around in ROW_SCAN and CELL_SCAN (§2.2) |
| REQ-SE-04 | `start()` / `stop()` / `reset()` on `Scanner` (§2.3) |
| REQ-SE-05/06 | `sk-focused` class + border+bg change (§2.4) |
| REQ-SE-07 | `prefers-reduced-motion` media query in scan.css (§2.4) |
| REQ-SE-08 | `--sk-*` custom properties (§2.4, §5) |
| REQ-SE-09/11 | `TriggerHandler` with `_pressing` flag (§2.5) |
| REQ-SE-10 | Single trigger key, no chord (§2.3) |
| REQ-SE-12/13/14 | `Scanner` class + `ScannerOptions` interface (§2.3) |
| REQ-TG-01/02 | `BoardCell[]` model + default cells (§3.2) |
| REQ-TG-03 | `BoardState.cols` 2–8, range input in settings bar (§3.3) |
| REQ-TG-04 | Settings bar as own scan row (§3.3) |
| REQ-TG-05/06/07 | `speech.ts` module + degradation banner (§3.6) |
| REQ-TG-08/09/10 | `editor.ts` dialog, Tab-navigable (§3.5) |
| REQ-TG-11 | Edit panel holds state until Save/Cancel (§3.5) |
| REQ-TG-12/13/14/15 | `storage.ts` auto-save + load + reset (§3.2, §3.4) |
| REQ-DC-01–05 | Session state machine FRONT→BACK→SUMMARY (§4.3) |
| REQ-DC-06–09 | `score.ts` + `storage.ts` (§4.5, §4.1) |
| REQ-DC-10–12 | Bundled JSON decks + contributor docs (§7) |
| REQ-DC-13 | Separate `Card`/`Deck` types, no shared data format (§4.2) |
| REQ-DC-14/15 | Scan layout per phase, single-button phases (§4.4) |
| REQ-AX-01 | `aria-label` on every interactive element (§3.3, §4.4) |
| REQ-AX-02 | Logical DOM order matches visual order (§3.3, §4.4) |
| REQ-AX-03 | Addressed via CSS contrast in app stylesheets (§5) |
| REQ-AX-04 | No hover-only elements; all actions on scan/click (§3.4, §4.4) |
| REQ-PF-01 | Vite static build + GitHub Pages deploy (§6) |
| REQ-PF-02 | No heavy runtime; no external fetches (§6.1) |
| REQ-PF-03 | Decks bundled at build time; no runtime fetch (§4.2) |
| REQ-SC-01–05 | No backend, accounts, paid APIs, camera, or unrelated product anywhere in design |
