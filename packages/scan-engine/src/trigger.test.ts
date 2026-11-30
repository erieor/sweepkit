import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TriggerHandler } from './trigger';

function fireKey(code: string, type: 'keydown' | 'keyup') {
  const event = new KeyboardEvent(type, { code, bubbles: true, cancelable: true });
  window.dispatchEvent(event);
  return event;
}

describe('TriggerHandler', () => {
  let handler: TriggerHandler;
  let callback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    callback = vi.fn();
    handler = new TriggerHandler([], callback);
    handler.attach();
  });

  afterEach(() => {
    handler.detach();
  });

  it('fires on Space keydown', () => {
    fireKey('Space', 'keydown');
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('fires on Enter keydown', () => {
    fireKey('Enter', 'keydown');
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('does not fire on an unrelated key', () => {
    fireKey('KeyA', 'keydown');
    expect(callback).toHaveBeenCalledTimes(0);
  });

  it('suppresses key-repeat (second keydown before keyup)', () => {
    fireKey('Space', 'keydown');
    fireKey('Space', 'keydown'); // simulated repeat
    fireKey('Space', 'keydown'); // simulated repeat
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('fires again after keyup clears the pressing flag', () => {
    fireKey('Space', 'keydown');
    fireKey('Space', 'keyup');
    fireKey('Space', 'keydown');
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it('fires on a custom trigger key', () => {
    handler.detach();
    const customCallback = vi.fn();
    const customHandler = new TriggerHandler(['F1'], customCallback);
    customHandler.attach();
    fireKey('F1', 'keydown');
    expect(customCallback).toHaveBeenCalledTimes(1);
    customHandler.detach();
  });

  it('does not fire after detach', () => {
    handler.detach();
    fireKey('Space', 'keydown');
    expect(callback).toHaveBeenCalledTimes(0);
  });
});
