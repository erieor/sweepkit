import { describe, it, expect, beforeEach } from 'vitest';
import { FocusManager } from './focus';

function makeEl(tag = 'div'): HTMLElement {
  return document.createElement(tag);
}

describe('FocusManager', () => {
  let fm: FocusManager;

  beforeEach(() => {
    fm = new FocusManager();
  });

  it('adds sk-focused to a highlighted cell', () => {
    const cell = makeEl('button');
    fm.highlightCell(cell);
    expect(cell.classList.contains('sk-focused')).toBe(true);
  });

  it('removes sk-focused from the previous cell when a new one is highlighted', () => {
    const a = makeEl('button');
    const b = makeEl('button');
    fm.highlightCell(a);
    fm.highlightCell(b);
    expect(a.classList.contains('sk-focused')).toBe(false);
    expect(b.classList.contains('sk-focused')).toBe(true);
  });

  it('adds sk-row-focused to a highlighted row', () => {
    const row = makeEl('div');
    fm.highlightRow(row);
    expect(row.classList.contains('sk-row-focused')).toBe(true);
  });

  it('removes sk-row-focused from the previous row', () => {
    const r1 = makeEl('div');
    const r2 = makeEl('div');
    fm.highlightRow(r1);
    fm.highlightRow(r2);
    expect(r1.classList.contains('sk-row-focused')).toBe(false);
    expect(r2.classList.contains('sk-row-focused')).toBe(true);
  });

  it('clear() removes all focus classes', () => {
    const row = makeEl('div');
    const cell = makeEl('button');
    fm.highlightRow(row);
    fm.highlightCell(cell);
    fm.clear();
    expect(row.classList.contains('sk-row-focused')).toBe(false);
    expect(cell.classList.contains('sk-focused')).toBe(false);
  });

  it('is idempotent: highlighting the same element twice does not duplicate classes', () => {
    const cell = makeEl('button');
    fm.highlightCell(cell);
    fm.highlightCell(cell);
    expect([...cell.classList].filter((c) => c === 'sk-focused').length).toBe(1);
  });
});
