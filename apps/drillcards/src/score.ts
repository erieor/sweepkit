import type { SessionResult } from './session';

/**
 * score.ts — derives and formats session results.
 * Pure functions; no DOM access.
 */

/** Format a SessionResult as a human-readable summary string. */
export function formatResult(result: SessionResult): string {
  const pct = result.total > 0
    ? Math.round((result.firstAttemptCorrect / result.total) * 100)
    : 0;
  return `${result.firstAttemptCorrect} of ${result.total} on first try (${pct}%) · ${result.repetitions} repeat${result.repetitions !== 1 ? 's' : ''}`;
}
