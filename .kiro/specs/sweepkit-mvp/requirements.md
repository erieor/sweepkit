# Requirements — Sweepkit MVP

## Overview

Sweepkit is a monorepo template that provides a shared single-switch scan engine and ships two distinct accessible web applications built on top of it: **Talkgrid** (communication board) and **Drillcards** (flashcard tutor). Both apps run entirely in the browser, require no accounts or backend, and are deployable as static sites.

---

## 1. Scan Engine (`packages/scan-engine`)

### 1.1 Row-column auto-scan

- **REQ-SE-01** The engine shall scan through focusable elements organised in a 2D grid: first highlighting each row in sequence, then — after the user activates a row — highlighting each cell in that row.
- **REQ-SE-02** Scan speed shall be configurable at runtime via a numeric parameter (milliseconds per step). The default shall be 1000 ms.
- **REQ-SE-03** When the last row (or last cell in a row) is reached, the scan shall wrap back to the first row (or first cell).
- **REQ-SE-04** The engine shall expose `start()`, `stop()`, and `reset()` methods so apps can control the scan lifecycle.

### 1.2 Visible focus

- **REQ-SE-05** The currently scanned element shall receive a visible highlight that changes both its border and background colour, so the focus indicator does not rely on colour alone.
- **REQ-SE-06** The highlight shall meet a 3:1 contrast ratio against adjacent colours (WCAG 2.1 AA).
- **REQ-SE-07** When the user's OS/browser has `prefers-reduced-motion` enabled, the highlight shall appear instantly with no transition animation.
- **REQ-SE-08** The focus style shall be applied via CSS custom properties (`--sk-*`) so apps can theme it without forking the engine.

### 1.3 Trigger input

- **REQ-SE-09** A switch activation shall be detected on `keydown` for the Space key (code `Space`), Enter key (code `Enter`), and one additional configurable keycode that apps supply at initialisation (default: none).
- **REQ-SE-10** No feature shall require two simultaneous keys or a mouse hover to activate.
- **REQ-SE-11** The engine shall ignore repeated `keydown` events fired while a key is held down (i.e. act only on the first press in each key-down sequence).

### 1.4 Public API

- **REQ-SE-12** The engine shall export a single `Scanner` class. Apps instantiate it with a container element and an options object; the engine discovers focusable children automatically.
- **REQ-SE-13** The options object shall include at minimum: `scanIntervalMs`, `triggerKeys`, `onActivate(element)` callback.
- **REQ-SE-14** The engine shall have no runtime dependency on Talkgrid or Drillcards internals.

---

## 2. Talkgrid (`apps/talkgrid`)

### 2.1 Communication board

- **REQ-TG-01** The board shall display a grid of cells. Each cell holds a label (text) and optionally an emoji or symbol character.
- **REQ-TG-02** The default board shall ship with at least 12 pre-filled cells covering common communication phrases.
- **REQ-TG-03** The user shall be able to change the number of columns (minimum 2, maximum 8) via a settings control.
- **REQ-TG-04** All board cells and settings controls shall be reachable and activatable using the scan engine alone — no mouse or hover required.

### 2.2 Speech output

- **REQ-TG-05** When a cell is activated, its label text shall be passed to `window.speechSynthesis.speak()`.
- **REQ-TG-06** If the Web Speech API is unavailable in the current browser, the app shall display a visible notice and continue to function (cell activation still visually confirms selection).
- **REQ-TG-07** Only the browser's built-in `speechSynthesis` shall be used. No external TTS API calls.

### 2.3 Board editing

- **REQ-TG-08** The user shall be able to edit any cell's label text directly in the browser.
- **REQ-TG-09** The user shall be able to edit any cell's symbol/emoji character.
- **REQ-TG-10** Cell edit mode shall be accessible: the edit controls must be operable without a mouse.
- **REQ-TG-11** A cell's content shall not be lost on accidental navigation away; unsaved edits shall persist in the edit form until explicitly cancelled.

### 2.4 Local persistence

- **REQ-TG-12** The current board layout (cell labels, symbols, column count) shall be saved to `localStorage` automatically on every change.
- **REQ-TG-13** On page load, the board shall restore from `localStorage` if a saved board exists; otherwise it shall load the default board.
- **REQ-TG-14** The user shall be able to reset the board to defaults via an explicit "Reset to default" action.
- **REQ-TG-15** No data shall be sent to any server. No accounts or login are required.

---

## 3. Drillcards (`apps/drillcards`)

### 3.1 Flashcard session

- **REQ-DC-01** The app shall present one card at a time, showing the front face (prompt) first.
- **REQ-DC-02** The user shall activate a single switch press to reveal the answer (back face).
- **REQ-DC-03** After the answer is revealed, the user shall choose one of two outcomes — "Got it" or "Again" — using the scan engine.
- **REQ-DC-04** "Got it" marks the card correct and advances to the next card. "Again" returns the card to the end of the current session queue.
- **REQ-DC-05** When all cards have been marked "Got it", the session ends and a summary screen is shown.

### 3.2 Scoring

- **REQ-DC-06** The app shall track, per session: total cards, cards correct on first attempt, number of "Again" repetitions.
- **REQ-DC-07** The session summary shall display the score and a "Start again" action.
- **REQ-DC-08** Session scores shall be saved to `localStorage` so the user can see their last result on the next visit.
- **REQ-DC-09** Scores shall not be sent to any server.

### 3.3 Card content

- **REQ-DC-10** Card decks shall be defined as JSON files bundled with the app. At least one default deck shall be included.
- **REQ-DC-11** Each card shall have a `front` field (prompt text) and a `back` field (answer text). Both are plain strings.
- **REQ-DC-12** The deck format shall be documented so contributors can add new decks without modifying app logic.
- **REQ-DC-13** The app shall not share or reuse Talkgrid's cell data format; Drillcards is not a reskin of Talkgrid.

### 3.4 One-switch navigation

- **REQ-DC-14** Every action in Drillcards (reveal answer, choose outcome, restart) shall be reachable with a single switch via the scan engine.
- **REQ-DC-15** No action shall require hover, simultaneous keypresses, or a pointer device.

---

## 4. Cross-cutting requirements

### 4.1 Accessibility

- **REQ-AX-01** All interactive elements shall have an accessible name (`aria-label` or visible label).
- **REQ-AX-02** Focus order shall be logical and consistent with the visual layout.
- **REQ-AX-03** Colour contrast for all text shall meet WCAG 2.1 AA (4.5:1 for normal text, 3:1 for large text).
- **REQ-AX-04** No interactive element shall be activatable only by hover.

### 4.2 Performance and deployment

- **REQ-PF-01** Each app shall build to a self-contained static bundle deployable to GitHub Pages with no server-side code.
- **REQ-PF-02** Each app shall load and be interactive in under 3 seconds on a mid-range mobile device on a 4G connection.
- **REQ-PF-03** Neither app shall make network requests at runtime (all assets bundled at build time).

### 4.3 Scope constraints (must not be violated)

- **REQ-SC-01** No backend, server, or database.
- **REQ-SC-02** No user accounts or authentication.
- **REQ-SC-03** No paid APIs or external API calls at runtime.
- **REQ-SC-04** No camera, microphone, or gesture input.
- **REQ-SC-05** No second unrelated product in this repository.
