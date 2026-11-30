/**
 * TriggerHandler — listens for switch-activation keypresses.
 *
 * Fires onTrigger once per physical keypress; suppresses key-repeat
 * events that the browser generates when a key is held down.
 */
export class TriggerHandler {
  private readonly _keys: Set<string>;
  private readonly _onTrigger: () => void;
  private _pressing: boolean = false;
  private _attached: boolean = false;

  private readonly _handleKeyDown: (e: KeyboardEvent) => void;
  private readonly _handleKeyUp: (e: KeyboardEvent) => void;

  constructor(triggerKeys: string[], onTrigger: () => void) {
    // Always include Space and Enter; merge with any extra keys the app supplies.
    this._keys = new Set(['Space', 'Enter', ...triggerKeys]);
    this._onTrigger = onTrigger;

    this._handleKeyDown = (e: KeyboardEvent) => {
      if (!this._keys.has(e.code)) return;
      if (this._pressing) return; // suppress key-repeat
      this._pressing = true;
      // Prevent page scroll on Space
      if (e.code === 'Space') e.preventDefault();
      this._onTrigger();
    };

    this._handleKeyUp = (e: KeyboardEvent) => {
      if (!this._keys.has(e.code)) return;
      this._pressing = false;
    };
  }

  attach(): void {
    if (this._attached) return;
    window.addEventListener('keydown', this._handleKeyDown);
    window.addEventListener('keyup', this._handleKeyUp);
    this._attached = true;
  }

  detach(): void {
    window.removeEventListener('keydown', this._handleKeyDown);
    window.removeEventListener('keyup', this._handleKeyUp);
    this._attached = false;
    this._pressing = false;
  }
}
