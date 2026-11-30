import { Scanner } from '@sweepkit/scan-engine';
import './app.css';

import { DEFAULT_BOARD, renderBoard, updateCell } from './board';
import type { BoardState } from './board';
import { speak, isAvailable as speechAvailable } from './speech';
import { open as openEditor } from './editor';
import { load, save } from './storage';

// ── State ──────────────────────────────────────────────────────────────────

let state: BoardState = load() ?? { ...DEFAULT_BOARD, cells: [...DEFAULT_BOARD.cells] };
let scanner: Scanner | null = null;

// ── DOM refs ───────────────────────────────────────────────────────────────

const scanRoot       = document.getElementById('scan-root')       as HTMLElement;
const boardContainer = document.getElementById('board-container') as HTMLElement;
const settingsBar    = document.getElementById('settings-bar')    as HTMLElement;
const speechBanner   = document.getElementById('speech-banner')   as HTMLElement;

// ── Render ─────────────────────────────────────────────────────────────────

function render(): void {
  renderBoard(state, boardContainer);
  updateColsDisplay();
  restartScanner();
}

function updateColsDisplay(): void {
  const label = settingsBar.querySelector<HTMLElement>('#tg-cols-label');
  if (label) label.textContent = `${state.cols} cols`;
}

// ── Scanner ────────────────────────────────────────────────────────────────

function restartScanner(): void {
  if (scanner) scanner.reset();
  scanner = new Scanner(scanRoot, {
    scanIntervalMs: 1200,
    onActivate: handleActivate,
  });
  scanner.start();
}

// ── Activation ─────────────────────────────────────────────────────────────

function handleActivate(el: HTMLElement): void {
  const action = el.dataset['action'];

  switch (action) {
    case 'speak': {
      const cellId = el.dataset['cellId'];
      if (!cellId) return;
      const cell = state.cells.find((c) => c.id === cellId);
      if (!cell) return;
      el.classList.add('tg-cell--activated');
      setTimeout(() => el.classList.remove('tg-cell--activated'), 300);
      speak(cell.label);
      break;
    }

    case 'edit': {
      const cellId = el.dataset['cellId'];
      if (!cellId) return;
      const cell = state.cells.find((c) => c.id === cellId);
      if (!cell) return;
      scanner?.stop();
      openEditor(cell, {
        onSave: (patch) => {
          state = updateCell(state, cellId, patch);
          save(state);
          render();
        },
        onCancel: () => restartScanner(),
      });
      break;
    }

    case 'reset': {
      // confirm() is accessible (browser native dialog)
      if (confirm('Reset board to defaults?')) {
        state = { ...DEFAULT_BOARD, cells: [...DEFAULT_BOARD.cells] };
        save(state);
        render();
      } else {
        restartScanner();
      }
      break;
    }

    case 'cols-down': {
      if (state.cols > 2) {
        state = { ...state, cols: state.cols - 1 };
        save(state);
        render();
      } else {
        restartScanner();
      }
      break;
    }

    case 'cols-up': {
      if (state.cols < 8) {
        state = { ...state, cols: state.cols + 1 };
        save(state);
        render();
      } else {
        restartScanner();
      }
      break;
    }
  }
}

// ── Settings bar ───────────────────────────────────────────────────────────

function buildSettingsBar(): void {
  settingsBar.innerHTML = `
    <div class="sk-row tg-settings-row" data-scan-row="settings">
      <button
        type="button"
        class="sk-cell tg-settings-btn"
        data-scan-cell
        data-action="cols-down"
        aria-label="Fewer columns"
      >◀ Cols</button>

      <span class="tg-settings-cols-display">
        <span id="tg-cols-label" aria-live="polite" aria-label="Current column count">${state.cols} cols</span>
      </span>

      <button
        type="button"
        class="sk-cell tg-settings-btn"
        data-scan-cell
        data-action="cols-up"
        aria-label="More columns"
      >Cols ▶</button>

      <button
        type="button"
        class="sk-cell tg-settings-btn"
        data-scan-cell
        data-action="reset"
        aria-label="Reset board to defaults"
      >↺ Reset</button>
    </div>
  `;
}

// ── Speech banner ──────────────────────────────────────────────────────────

function setupSpeechBanner(): void {
  if (speechAvailable()) {
    speechBanner.hidden = true;
    return;
  }
  speechBanner.hidden = false;
  speechBanner
    .querySelector('.tg-banner__dismiss')
    ?.addEventListener('click', () => {
      speechBanner.hidden = true;
    });
}

// ── Boot ───────────────────────────────────────────────────────────────────

function init(): void {
  setupSpeechBanner();
  buildSettingsBar();
  render();
}

init();
