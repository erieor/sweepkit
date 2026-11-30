import type { SessionResult } from './session';

const STORAGE_KEY = 'sweepkit.drillcards.lastscore';

export function saveScore(result: SessionResult): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
  } catch {
    // localStorage unavailable — fail silently
  }
}

export function loadLastScore(): SessionResult | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidResult(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isValidResult(v: unknown): v is SessionResult {
  if (typeof v !== 'object' || v === null) return false;
  const obj = v as Record<string, unknown>;
  return (
    typeof obj['total'] === 'number' &&
    typeof obj['firstAttemptCorrect'] === 'number' &&
    typeof obj['repetitions'] === 'number' &&
    typeof obj['completedAt'] === 'string'
  );
}
