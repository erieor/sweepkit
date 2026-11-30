/**
 * FocusManager — applies and removes the sk-focused / sk-row-focused
 * CSS classes that make the current scan position visible.
 *
 * All visual styling lives in scan.css; this module only manages classes.
 */
export class FocusManager {
  private _currentCell: HTMLElement | null = null;
  private _currentRow: HTMLElement | null = null;

  /** Highlight a row group element (ROW_SCAN phase). */
  highlightRow(row: HTMLElement): void {
    if (this._currentRow === row) return;
    this._clearRow();
    this._currentRow = row;
    row.classList.add('sk-row-focused');
  }

  /** Highlight a cell element (CELL_SCAN phase). */
  highlightCell(cell: HTMLElement): void {
    if (this._currentCell === cell) return;
    this._clearCell();
    this._currentCell = cell;
    cell.classList.add('sk-focused');
  }

  /** Remove all focus classes. */
  clear(): void {
    this._clearCell();
    this._clearRow();
  }

  private _clearCell(): void {
    if (this._currentCell) {
      this._currentCell.classList.remove('sk-focused');
      this._currentCell = null;
    }
  }

  private _clearRow(): void {
    if (this._currentRow) {
      this._currentRow.classList.remove('sk-row-focused');
      this._currentRow = null;
    }
  }
}
