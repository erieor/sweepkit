import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { Scanner } from './scanner';

// Build a container with rows and cells
function makeContainer(rowCount: number, cellsPerRow: number): HTMLElement {
  const container = document.createElement('div');
  for (let r = 0; r < rowCount; r++) {
    const row = document.createElement('div');
    row.setAttribute('data-scan-row', String(r));
    for (let c = 0; c < cellsPerRow; c++) {
      const cell = document.createElement('button');
      cell.setAttribute('data-scan-cell', '');
      cell.setAttribute('data-row', String(r));
      cell.setAttribute('data-col', String(c));
      row.appendChild(cell);
    }
    container.appendChild(row);
  }
  return container;
}

function fireKey(code: string, type: 'keydown' | 'keyup' = 'keydown') {
  window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
}

describe('Scanner', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('advances row highlight on each interval tick', () => {
    const container = makeContainer(3, 2);
    const rows = container.querySelectorAll('[data-scan-row]');
    const onActivate = vi.fn();
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate });

    scanner.start();
    expect(rows[0].classList.contains('sk-row-focused')).toBe(true);

    vi.advanceTimersByTime(100);
    expect(rows[1].classList.contains('sk-row-focused')).toBe(true);
    expect(rows[0].classList.contains('sk-row-focused')).toBe(false);

    vi.advanceTimersByTime(100);
    expect(rows[2].classList.contains('sk-row-focused')).toBe(true);

    scanner.reset();
  });

  it('wraps back to first row after last row', () => {
    const container = makeContainer(2, 2);
    const rows = container.querySelectorAll('[data-scan-row]');
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate: vi.fn() });

    scanner.start();
    vi.advanceTimersByTime(100); // row 1
    vi.advanceTimersByTime(100); // wraps to row 0
    expect(rows[0].classList.contains('sk-row-focused')).toBe(true);
    scanner.reset();
  });

  it('trigger during ROW_SCAN enters CELL_SCAN', () => {
    const container = makeContainer(2, 3);
    const firstRow = container.querySelector('[data-scan-row]') as HTMLElement;
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate: vi.fn() });

    scanner.start();
    expect(firstRow.classList.contains('sk-row-focused')).toBe(true);

    fireKey('Space');
    // Should now be in cell scan on first row's first cell
    const cells = firstRow.querySelectorAll('[data-scan-cell]');
    expect(cells[0].classList.contains('sk-focused')).toBe(true);

    scanner.reset();
  });

  it('trigger during CELL_SCAN calls onActivate with the correct element', () => {
    const container = makeContainer(1, 3);
    const onActivate = vi.fn();
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate });

    scanner.start();
    fireKey('Space');           // keydown: select row → enter cell scan, cell 0 highlighted
    fireKey('Space', 'keyup');  // keyup: release, so next press is not treated as repeat
    vi.advanceTimersByTime(100); // advance to cell 1
    fireKey('Space');           // keydown: activate cell 1

    expect(onActivate).toHaveBeenCalledTimes(1);
    const activated = onActivate.mock.calls[0][0] as HTMLElement;
    expect(activated.getAttribute('data-col')).toBe('1');

    scanner.reset();
  });

  it('cell scan times out and returns to row scan', () => {
    const container = makeContainer(2, 2);
    const rows = container.querySelectorAll('[data-scan-row]');
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate: vi.fn() });

    scanner.start();
    fireKey('Space'); // enter cell scan on row 0

    // Advance past all cells — 2 cells means after 2 ticks it returns to row scan
    vi.advanceTimersByTime(100); // cell 1
    vi.advanceTimersByTime(100); // past last cell → back to row scan

    expect(rows[0].classList.contains('sk-row-focused')).toBe(true);
    scanner.reset();
  });

  it('reset returns to IDLE and clears focus', () => {
    const container = makeContainer(2, 2);
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate: vi.fn() });

    scanner.start();
    vi.advanceTimersByTime(100);
    scanner.reset();

    const focused = container.querySelector('.sk-row-focused, .sk-focused');
    expect(focused).toBeNull();
  });

  it('stop then start resumes from the beginning of row scan', () => {
    const container = makeContainer(3, 2);
    const rows = container.querySelectorAll('[data-scan-row]');
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate: vi.fn() });

    scanner.start();
    vi.advanceTimersByTime(100); // row 1
    scanner.stop();
    scanner.start(); // should restart row scan from row 0
    expect(rows[0].classList.contains('sk-row-focused')).toBe(true);

    scanner.reset();
  });

  it('Enter key also triggers activation', () => {
    const container = makeContainer(1, 2);
    const onActivate = vi.fn();
    const scanner = new Scanner(container, { scanIntervalMs: 100, onActivate });

    scanner.start();
    fireKey('Enter');           // select row → enter cell scan
    fireKey('Enter', 'keyup');  // release
    fireKey('Enter');           // activate cell 0
    expect(onActivate).toHaveBeenCalledTimes(1);

    scanner.reset();
  });
});
