import { FocusManager } from './focus';
import { TriggerHandler } from './trigger';

export interface ScannerOptions {
  /** Milliseconds between scan steps. Default: 1000. */
  scanIntervalMs?: number;
  /** Additional key codes that act as a switch press (Space and Enter are always included). */
  triggerKeys?: string[];
  /** Called with the activated element when the user selects a cell. */
  onActivate: (element: HTMLElement) => void;
}

type ScanPhase = 'IDLE' | 'ROW_SCAN' | 'CELL_SCAN';

/**
 * Scanner — two-phase row-column auto-scan engine.
 *
 * Usage:
 *   const scanner = new Scanner(containerEl, { onActivate: (el) => ... });
 *   scanner.start();
 *
 * The container must have children marked with:
 *   data-scan-row  — identifies a row group element
 *   data-scan-cell — identifies a scannable cell within a row
 */
export class Scanner {
  private readonly _container: HTMLElement;
  private readonly _options: Required<ScannerOptions>;
  private readonly _focus: FocusManager;
  private readonly _trigger: TriggerHandler;

  private _phase: ScanPhase = 'IDLE';
  private _rowIndex: number = 0;
  private _cellIndex: number = 0;
  private _intervalId: ReturnType<typeof setInterval> | null = null;

  constructor(container: HTMLElement, options: ScannerOptions) {
    this._container = container;
    this._options = {
      scanIntervalMs: options.scanIntervalMs ?? 1000,
      triggerKeys: options.triggerKeys ?? [],
      onActivate: options.onActivate,
    };
    this._focus = new FocusManager();
    this._trigger = new TriggerHandler(this._options.triggerKeys, () => this._onTrigger());
  }

  // ── Lifecycle ──────────────────────────────────────────────────────────

  start(): void {
    if (this._phase !== 'IDLE') return;
    this._trigger.attach();
    this._enterRowScan();
  }

  /** Pause the scan without losing position. Call start() to resume. */
  stop(): void {
    this._clearInterval();
    this._trigger.detach();
    this._focus.clear();
    // Keep _phase and indices so resume works; callers may call start() again.
    // But set phase to IDLE so start() will re-enter from row scan.
    this._phase = 'IDLE';
  }

  /** Stop the scan and reset to the beginning. */
  reset(): void {
    this._clearInterval();
    this._trigger.detach();
    this._focus.clear();
    this._phase = 'IDLE';
    this._rowIndex = 0;
    this._cellIndex = 0;
  }

  // ── Internal ───────────────────────────────────────────────────────────

  private _rows(): HTMLElement[] {
    return Array.from(
      this._container.querySelectorAll<HTMLElement>('[data-scan-row]'),
    );
  }

  private _cells(row: HTMLElement): HTMLElement[] {
    return Array.from(row.querySelectorAll<HTMLElement>('[data-scan-cell]'));
  }

  private _enterRowScan(): void {
    this._phase = 'ROW_SCAN';
    this._rowIndex = 0;
    this._cellIndex = 0;
    this._highlightCurrentRow();
    this._clearInterval();
    this._intervalId = setInterval(() => this._tickRow(), this._options.scanIntervalMs);
  }

  private _tickRow(): void {
    const rows = this._rows();
    if (rows.length === 0) return;
    this._rowIndex = (this._rowIndex + 1) % rows.length;
    this._highlightCurrentRow();
  }

  private _highlightCurrentRow(): void {
    const rows = this._rows();
    if (rows.length === 0) return;
    this._focus.clear();
    this._focus.highlightRow(rows[this._rowIndex]);
  }

  private _enterCellScan(): void {
    this._phase = 'CELL_SCAN';
    this._cellIndex = 0;
    const rows = this._rows();
    if (rows.length === 0) {
      this._enterRowScan();
      return;
    }
    const row = rows[this._rowIndex];
    const cells = this._cells(row);
    if (cells.length === 0) {
      this._enterRowScan();
      return;
    }
    this._highlightCurrentCell(row);
    this._clearInterval();
    this._intervalId = setInterval(() => this._tickCell(row), this._options.scanIntervalMs);
  }

  private _tickCell(row: HTMLElement): void {
    const cells = this._cells(row);
    if (cells.length === 0) {
      this._enterRowScan();
      return;
    }
    this._cellIndex++;
    if (this._cellIndex >= cells.length) {
      // Timed out without selection — return to row scan
      this._enterRowScan();
      return;
    }
    this._highlightCurrentCell(row);
  }

  private _highlightCurrentCell(row: HTMLElement): void {
    const cells = this._cells(row);
    if (cells.length === 0) return;
    this._focus.clear();
    this._focus.highlightRow(row);
    this._focus.highlightCell(cells[this._cellIndex]);
  }

  private _onTrigger(): void {
    if (this._phase === 'ROW_SCAN') {
      this._clearInterval();
      this._enterCellScan();
    } else if (this._phase === 'CELL_SCAN') {
      this._clearInterval();
      const rows = this._rows();
      const row = rows[this._rowIndex];
      const cells = this._cells(row);
      const activated = cells[this._cellIndex];
      this._focus.clear();
      this._enterRowScan();
      if (activated) {
        this._options.onActivate(activated);
      }
    }
  }

  private _clearInterval(): void {
    if (this._intervalId !== null) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
  }
}
