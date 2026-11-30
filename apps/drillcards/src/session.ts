import type { Card, Deck } from './deck';

export interface SessionResult {
  total: number;
  firstAttemptCorrect: number;
  repetitions: number;
  completedAt: string; // ISO timestamp
}

export type SessionState =
  | { phase: 'front'; card: Card; index: number }
  | { phase: 'back'; card: Card; index: number }
  | { phase: 'summary'; result: SessionResult };

/**
 * SessionMachine — pure state machine for a Drillcards study session.
 *
 * No DOM access. main.ts reads .state and re-renders after each call.
 *
 * Session flow:
 *   front → (reveal) → back → (gotIt | again) → front | summary
 */
export class SessionMachine {
  private readonly _deck: Deck;
  private _queue: Array<{ card: Card; originalIndex: number }>;
  private _state: SessionState;

  // Per-card tracking: has this card had an "again" before its first "got it"?
  private _hadAgain: Map<number, boolean>;
  private _repetitions: number;
  private _firstAttemptCorrect: number;

  constructor(deck: Deck) {
    this._deck = deck;
    this._queue = deck.cards.map((card, i) => ({ card, originalIndex: i }));
    this._hadAgain = new Map();
    this._repetitions = 0;
    this._firstAttemptCorrect = 0;
    this._state = this._makeFrontState();
  }

  get state(): SessionState {
    return this._state;
  }

  /** Reveal the back face of the current card. No-op if not in 'front' phase. */
  reveal(): void {
    if (this._state.phase !== 'front') return;
    this._state = { phase: 'back', card: this._state.card, index: this._state.index };
  }

  /** Mark current card correct; advance to next card or summary. */
  gotIt(): void {
    if (this._state.phase !== 'back') return;
    const { index } = this._state;

    // First-attempt correct = gotIt with no prior again on this card
    if (!this._hadAgain.get(index)) {
      this._firstAttemptCorrect++;
    }

    // Remove this card from the front of the queue (it was the head)
    this._queue.shift();

    if (this._queue.length === 0) {
      this._state = {
        phase: 'summary',
        result: {
          total: this._deck.cards.length,
          firstAttemptCorrect: this._firstAttemptCorrect,
          repetitions: this._repetitions,
          completedAt: new Date().toISOString(),
        },
      };
    } else {
      this._state = this._makeFrontState();
    }
  }

  /** Re-queue the current card at the end; return to front phase. */
  again(): void {
    if (this._state.phase !== 'back') return;
    const current = this._queue[0];
    this._hadAgain.set(current.originalIndex, true);
    this._repetitions++;
    // Move head to tail
    this._queue.push(this._queue.shift()!);
    this._state = this._makeFrontState();
  }

  /** Reset to initial state with the same deck. */
  restart(): void {
    this._queue = this._deck.cards.map((card, i) => ({ card, originalIndex: i }));
    this._hadAgain = new Map();
    this._repetitions = 0;
    this._firstAttemptCorrect = 0;
    this._state = this._makeFrontState();
  }

  private _makeFrontState(): SessionState {
    const head = this._queue[0];
    return { phase: 'front', card: head.card, index: head.originalIndex };
  }
}
