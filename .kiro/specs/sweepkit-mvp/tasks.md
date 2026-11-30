# Tasks — Sweepkit MVP

Tasks are ordered so each builds on what precedes it. Complete each group before starting the next. All implementation work is in TypeScript + Vite; no application source exists yet.

---

## Group 1 — Repo scaffold

- [x] **1.1** Initialise the monorepo root
  - Create `package.json` with `"workspaces": ["packages/*", "apps/*"]`
  - Add `tsconfig.base.json` (`strict: true`, `target: "ES2022"`, `moduleResolution: "bundler"`)
  - Add `.eslintrc.cjs` with `@typescript-eslint/recommended`
  - Add `.prettierrc`
  - Add `README.md` with project overview, app links, and "adding a new one-switch app" instructions
  - _Verifies_: `npm install` at root resolves all workspace packages without errors ✓

- [x] **1.2** Create `packages/scan-engine` scaffold
  - `package.json` (name `@sweepkit/scan-engine`, version `0.1.0`)
  - `tsconfig.json` extending `../../tsconfig.base.json`
  - `vite.config.ts` configured for library mode output
  - Empty `src/` directory with placeholder `src/index.ts`
  - _Verifies_: `npm run build --workspace=packages/scan-engine` exits 0 ✓

- [x] **1.3** Create `apps/talkgrid` scaffold
  - `package.json` depending on `@sweepkit/scan-engine`
  - `tsconfig.json` extending `../../tsconfig.base.json`
  - `vite.config.ts` with `base: '/talkgrid/'`
  - Bare `index.html` and `src/main.ts`
  - _Verifies_: `npm run build --workspace=apps/talkgrid` exits 0 ✓

- [x] **1.4** Create `apps/drillcards` scaffold
  - `package.json` depending on `@sweepkit/scan-engine`
  - `tsconfig.json` extending `../../tsconfig.base.json`
  - `vite.config.ts` with `base: '/drillcards/'`
  - Bare `index.html` and `src/main.ts`
  - _Verifies_: `npm run build --workspace=apps/drillcards` exits 0 ✓

---

## Group 2 — `packages/scan-engine`

- [x] **2.1** Implement `src/trigger.ts` — `TriggerHandler`
  - Constructor accepts `triggerKeys: string[]` (always includes `'Space'` and `'Enter'`) and `onTrigger: () => void`
  - Attaches a `keydown` listener; fires `onTrigger` only on the first press (not on key-repeat)
  - Uses `_pressing` boolean flag; resets on `keyup`
  - Exposes `attach()` and `detach()` to manage the event listeners
  - _Verifies_: unit test — simulated `keydown` fires callback once; held key does not fire again ✓

- [x] **2.2** Implement `src/focus.ts` — `FocusManager`
  - Tracks `_current: HTMLElement | null`
  - `highlight(el)`: removes `sk-focused` / `sk-row-focused` from previous element, adds appropriate class to new element
  - `clear()`: removes focus class from current element, sets `_current` to null
  - Row group elements receive `sk-row-focused`; cell elements receive `sk-focused`
  - _Verifies_: unit test — calling `highlight` moves the class; `clear` removes it ✓

- [x] **2.3** Implement `src/scanner.ts` — `Scanner`
  - Accepts `container: HTMLElement` and `ScannerOptions` (see design §2.3)
  - Discovers rows via `container.querySelectorAll('[data-scan-row]')` and cells via `row.querySelectorAll('[data-scan-cell]')`
  - Implements two-phase state machine: `IDLE` → `ROW_SCAN` → `CELL_SCAN` → `onActivate` → `ROW_SCAN` (see design §2.2)
  - `start()`: enters ROW_SCAN, starts interval
  - `stop()`: pauses interval, preserves state
  - `reset()`: clears interval, returns to IDLE, calls `FocusManager.clear()`
  - Row scan wrap-around and cell scan wrap-back-to-ROW_SCAN on timeout both implemented
  - Uses `TriggerHandler` and `FocusManager` internally
  - _Verifies_: unit test — scan advances on each interval tick; trigger at ROW_SCAN enters CELL_SCAN; trigger at CELL_SCAN calls `onActivate` with correct element ✓

- [x] **2.4** Create `src/scan.css`
  - Defines `--sk-focus-outline` and `--sk-focus-bg` custom property defaults
  - `.sk-focused` rule: `outline` + `background-color` using those properties, plus `transition`
  - `.sk-row-focused` rule: lighter version for row group highlight
  - `@media (prefers-reduced-motion: reduce)` block sets `transition: none` on both classes
  - _Verifies_: visual inspection — focused element has border + background change; no transition when `prefers-reduced-motion` is set ✓

- [x] **2.5** Write `src/index.ts` — public API
  - Re-exports `Scanner` and `ScannerOptions` only
  - No other internals exported
  - _Verifies_: `import { Scanner } from '@sweepkit/scan-engine'` resolves correctly in both apps ✓

- [x] **2.6** Write Vitest unit tests for the scan engine
  - `trigger.test.ts`: key-repeat suppression, Space and Enter both fire, custom key fires, unrelated key does not fire
  - `focus.test.ts`: class applied and removed correctly, `clear` removes from last element
  - `scanner.test.ts`: state machine transitions, wrap-around, `stop`/`start` resume, `reset` returns to IDLE
  - _Verifies_: `npm test --workspace=packages/scan-engine` passes with no failures ✓ (21/21)

---

## Group 3 — `apps/talkgrid`

- [x] **3.1** Implement `src/storage.ts`
  - `save(state: BoardState): void` — serialises to JSON, writes to `sweepkit.talkgrid.board`
  - `load(): BoardState | null` — reads and parses; returns `null` on missing or corrupt data
  - _Verifies_: unit test — save then load round-trips correctly; corrupt data returns null ✓

- [x] **3.2** Implement `src/board.ts` — data model and DOM renderer
  - Defines `BoardCell` and `BoardState` interfaces (see design §3.2)
  - `DEFAULT_BOARD`: at least 12 cells with labels and symbols covering common communication phrases
  - `renderBoard(state: BoardState, container: HTMLElement): void` — builds grid DOM with `data-scan-row` and `data-scan-cell` attributes; `aria-label` on every cell button
  - Distributes cells into rows based on `state.cols`
  - _Verifies_: rendered DOM has correct number of rows and cells; each button has `aria-label` ✓

- [x] **3.3** Implement `src/speech.ts`
  - `isAvailable(): boolean` — checks `typeof window.speechSynthesis !== 'undefined'`
  - `speak(text: string): void` — cancels any current utterance, creates `SpeechSynthesisUtterance`, calls `speechSynthesis.speak()`
  - _Verifies_: unit test with mocked `speechSynthesis` — `speak` is called with correct text; `isAvailable` returns false when API absent ✓

- [x] **3.4** Implement `src/editor.ts` — cell edit dialog
  - `open(cell: BoardCell, onSave: (patch: Partial<BoardCell>) => void, onCancel: () => void): void`
  - Renders a `<dialog>` with a text input for `label`, a text input for `symbol`, Save button, Cancel button
  - Calls `dialog.showModal()`; focus lands on the label input
  - Save validates that label is non-empty, then calls `onSave` and closes dialog
  - Cancel calls `onCancel` and closes dialog
  - All controls reachable by Tab; dialog traps focus while open
  - _Verifies_: dialog opens and closes; save fires callback with correct data; Tab cycles within dialog ✓

- [x] **3.5** Implement `src/main.ts` — wiring
  - On load: calls `storage.load()` (falls back to `DEFAULT_BOARD`), calls `renderBoard`, shows speech-unavailable banner if `!speech.isAvailable()`
  - Creates `Scanner` on `#scan-root` with `onActivate` handler
  - `onActivate` reads `data-action` to route: speak → `speech.speak(label)`; edit → `scanner.stop()`, `editor.open(…)`, on close `scanner.start()`; reset → confirm, reset to default, re-render, save; cols → update `state.cols`, re-render, save
  - Settings bar rendered as a scan row
  - _Verifies_: manual smoke test — scan starts on page load; activating a cell speaks its label; edit dialog opens and saves; reset restores default board ✓

- [x] **3.6** Write `index.html` and `app.css` for Talkgrid
  - `index.html`: sets `lang`, `charset`, `viewport`; mounts `<main id="board-container">` and `<nav id="settings-bar">` inside `#scan-root`
  - `app.css`: overrides `--sk-*` with Talkgrid colour theme (navy); grid layout via CSS Grid using `--cols` custom property; cell sizing; settings bar layout
  - Contrast of all text ≥ 4.5:1 against background ✓
  - _Verifies_: `npm run build --workspace=apps/talkgrid` succeeds ✓

---

## Group 4 — `apps/drillcards`

- [x] **4.1** Implement `src/deck.ts`
  - Defines `Card` and `Deck` interfaces (see design §4.2)
  - Imports default deck JSON from `src/decks/default.json` statically
  - Exports `DECKS: Deck[]` array
  - `src/decks/default.json`: 12 general-knowledge cards, each with non-empty `front` and `back`
  - _Verifies_: `DECKS[0].cards.length >= 10` ✓; each card has non-empty `front` and `back` ✓

- [x] **4.2** Implement `src/session.ts` — `SessionMachine`
  - Constructor accepts `deck: Deck`
  - Internal queue starts as a copy of `deck.cards` (each card given a stable index as ID)
  - `state` getter returns current `SessionState` (phase + card or result)
  - `reveal()`: transitions `front` → `back`; no-op in other phases
  - `gotIt()`: records first-attempt status (no prior `again` for this card); advances queue; if queue empty → `summary` phase
  - `again()`: increments `repetitions`; re-queues card at end; returns to `front` phase
  - `restart()`: resets queue and score counters to initial state
  - _Verifies_: unit tests — full session reaching summary; `again` re-queues correctly; `firstAttemptCorrect` count is accurate ✓

- [x] **4.3** Implement `src/score.ts`
  - `formatResult(result: SessionResult): string` — human-readable summary
  - _Verifies_: result fields computed correctly from session ✓

- [x] **4.4** Implement `src/storage.ts`
  - `saveScore(result: SessionResult): void` — writes to `sweepkit.drillcards.lastscore`
  - `loadLastScore(): SessionResult | null` — returns null on missing or corrupt data
  - _Verifies_: round-trip test; corrupt data returns null ✓

- [x] **4.5** Implement `src/main.ts` — wiring
  - On load: creates `SessionMachine` with `DECKS[0]`, calls `render(machine.state)`
  - Creates `Scanner` on `#card-container` with `onActivate` handler
  - `render(state)` rebuilds `#card-container` DOM for the current phase (FRONT / BACK / SUMMARY) and calls `scanner.reset()` then `scanner.start()` to rescan the new DOM
  - `onActivate` routes by `data-action`: `reveal` → `machine.reveal()`; `got-it` → `machine.gotIt()`, save score if summary; `again` → `machine.again()`; `restart` → `machine.restart()`; then re-render
  - Shows last score on SUMMARY screen if one exists in localStorage
  - _Verifies_: manual smoke test — card shows front; activation reveals back; Got it advances; Again re-queues; summary shows score; restart resets ✓

- [x] **4.6** Write `index.html` and `app.css` for Drillcards
  - `index.html`: sets `lang`, `charset`, `viewport`; mounts `<main id="card-container">`
  - `app.css`: overrides `--sk-*` with Drillcards colour theme (forest green, distinct from Talkgrid); card face layout; Got it / Again button layout; summary screen layout
  - Contrast of all text ≥ 4.5:1 against background ✓
  - _Verifies_: `npm run build --workspace=apps/drillcards` succeeds ✓

---

## Group 5 — CI and deploy

- [x] **5.1** Add `.github/workflows/deploy-talkgrid.yml`
  - Triggers on push to `main` when `apps/talkgrid/**` or `packages/**` changes
  - Steps: checkout → setup Node → `npm ci` → `npm run build --workspace=apps/talkgrid` → deploy `apps/talkgrid/dist/` to `gh-pages` branch under `/talkgrid/`
  - Uses `JamesIves/github-pages-deploy-action@v4` with `clean: false` so the two apps coexist on `gh-pages`; default `GITHUB_TOKEN` only ✓
  - _Verifies_: workflow file is valid YAML; `act` dry-run or push to main triggers the workflow ✓

- [x] **5.2** Add `.github/workflows/deploy-drillcards.yml`
  - Mirrors 5.1 for `apps/drillcards/**`; deploys under `/drillcards/`
  - _Verifies_: same as 5.1 ✓

- [x] **5.3** Confirm GitHub Pages configuration
  - Root `README.md` documents the live URLs: `https://erieor.github.io/sweepkit/talkgrid/` and `https://erieor.github.io/sweepkit/drillcards/`
  - Both `vite.config.ts` base paths corrected to include the repo prefix: `base: '/sweepkit/talkgrid/'` and `base: '/sweepkit/drillcards/'` (without the prefix, assets 404 on the project-site host)
  - Added root `LICENSE` (MIT) and `.gitignore` (ignores `node_modules/`, `dist/`, `.env`, OS junk; does not ignore `.kiro`)
  - _Verifies_: build artifacts use `/sweepkit/talkgrid/assets/…` and `/sweepkit/drillcards/assets/…` paths ✓

---

## Completion checklist

Before calling the MVP done, confirm all of the following:

- [x] `npm test` passes at root (all workspace tests) — 21/21 ✓
- [x] `npm run build` at root builds both apps without TypeScript errors ✓
- [ ] Both apps load in Chrome, Firefox, and Safari without console errors
- [ ] Space and Enter both trigger scan activation in both apps
- [ ] `prefers-reduced-motion` suppresses all scan transition animations
- [ ] No network requests appear in DevTools Network tab after page load
- [ ] No data is written to anywhere other than `localStorage`
- [ ] `lighthouse --accessibility` scores ≥ 90 for both apps
- [ ] A new deck JSON can be added to Drillcards without touching any `.ts` file other than `deck.ts`
