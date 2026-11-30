import { Scanner } from '@sweepkit/scan-engine';
import './app.css';

import { DECKS } from './deck';
import { SessionMachine } from './session';
import type { SessionState } from './session';
import { formatResult } from './score';
import { saveScore, loadLastScore } from './storage';

// ── Bootstrap ──────────────────────────────────────────────────────────────

const deck = DECKS[0];
let machine = new SessionMachine(deck);
let scanner: Scanner | null = null;

const cardContainer = document.getElementById('card-container') as HTMLElement;

// ── Render ─────────────────────────────────────────────────────────────────

function render(): void {
  if (scanner) scanner.reset();
  buildDOM(machine.state);
  scanner = new Scanner(cardContainer, {
    scanIntervalMs: 1500,
    onActivate: handleActivate,
  });
  scanner.start();
}

function buildDOM(state: SessionState): void {
  cardContainer.innerHTML = '';

  if (state.phase === 'front') {
    cardContainer.innerHTML = `
      <div class="sk-row dc-row" data-scan-row="0">
        <button
          type="button"
          class="sk-cell dc-card dc-card--front"
          data-scan-cell
          data-action="reveal"
          aria-label="Reveal answer"
        >
          <span class="dc-card__prompt" aria-hidden="true">Press switch to reveal</span>
          <p class="dc-card__front">${escHtml(state.card.front)}</p>
        </button>
      </div>
    `;

  } else if (state.phase === 'back') {
    cardContainer.innerHTML = `
      <div class="dc-answer-panel" role="region" aria-label="Answer">
        <p class="dc-card__back">${escHtml(state.card.back)}</p>
      </div>
      <div class="sk-row dc-row dc-row--actions" data-scan-row="0">
        <button
          type="button"
          class="sk-cell dc-btn dc-btn--got-it"
          data-scan-cell
          data-action="got-it"
          aria-label="Got it — I knew that"
        >✓ Got it</button>
        <button
          type="button"
          class="sk-cell dc-btn dc-btn--again"
          data-scan-cell
          data-action="again"
          aria-label="Again — show me later"
        >↩ Again</button>
      </div>
    `;

  } else {
    // summary
    const { result } = state;
    const lastScore = loadLastScore();
    const prevLine = lastScore && lastScore.completedAt !== result.completedAt
      ? `<p class="dc-summary__prev">Last session: ${escHtml(formatResult(lastScore))}</p>`
      : '';

    cardContainer.innerHTML = `
      <div class="dc-summary" role="region" aria-label="Session summary">
        <h2 class="dc-summary__title">Session complete!</h2>
        <p class="dc-summary__score">${escHtml(formatResult(result))}</p>
        ${prevLine}
      </div>
      <div class="sk-row dc-row" data-scan-row="0">
        <button
          type="button"
          class="sk-cell dc-btn dc-btn--restart"
          data-scan-cell
          data-action="restart"
          aria-label="Start again"
        >↺ Start again</button>
      </div>
    `;
  }
}

// ── Activation ─────────────────────────────────────────────────────────────

function handleActivate(el: HTMLElement): void {
  const action = el.dataset['action'];

  switch (action) {
    case 'reveal':
      machine.reveal();
      render();
      break;

    case 'got-it':
      machine.gotIt();
      if (machine.state.phase === 'summary') {
        saveScore(machine.state.result);
      }
      render();
      break;

    case 'again':
      machine.again();
      render();
      break;

    case 'restart':
      machine.restart();
      render();
      break;
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function escHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Boot ───────────────────────────────────────────────────────────────────

render();
