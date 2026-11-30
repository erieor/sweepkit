import type { BoardState } from './board';

const STORAGE_KEY = 'sweepkit.talkgrid.board';

export function save(state: BoardState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage may be unavailable (private browsing quota); fail silently.
  }
}

export function load(): BoardState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidBoardState(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isValidBoardState(v: unknown): v is BoardState {
  if (typeof v !== 'object' || v === null) return false;
  const obj = v as Record<string, unknown>;
  if (typeof obj['cols'] !== 'number') return false;
  if (!Array.isArray(obj['cells'])) return false;
  return (obj['cells'] as unknown[]).every(isValidCell);
}

function isValidCell(v: unknown): boolean {
  if (typeof v !== 'object' || v === null) return false;
  const obj = v as Record<string, unknown>;
  return typeof obj['id'] === 'string' &&
    typeof obj['label'] === 'string' &&
    typeof obj['symbol'] === 'string';
}
