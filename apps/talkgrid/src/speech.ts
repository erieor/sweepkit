/**
 * speech.ts — thin wrapper around the Web Speech API.
 *
 * isAvailable() must be checked before calling speak().
 * If unavailable, the app shows a degradation banner (see main.ts).
 */

export function isAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speak(text: string): void {
  if (!isAvailable()) return;
  // Cancel any in-progress utterance before starting a new one.
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.speak(utterance);
}
