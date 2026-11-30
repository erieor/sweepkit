export interface BoardCell {
  id: string;
  label: string;
  symbol: string;
}

export interface BoardState {
  cols: number;
  cells: BoardCell[];
}

export const DEFAULT_BOARD: BoardState = {
  cols: 4,
  cells: [
    { id: '1', label: 'Yes',          symbol: '✅' },
    { id: '2', label: 'No',           symbol: '❌' },
    { id: '3', label: 'Help',         symbol: '🙋' },
    { id: '4', label: 'More',         symbol: '➕' },
    { id: '5', label: 'Stop',         symbol: '✋' },
    { id: '6', label: 'Hello',        symbol: '👋' },
    { id: '7', label: 'Thank you',    symbol: '🙏' },
    { id: '8', label: 'I want',       symbol: '👉' },
    { id: '9', label: 'I feel happy', symbol: '😊' },
    { id: '10', label: 'I feel sad',   symbol: '😢' },
    { id: '11', label: 'I am tired',   symbol: '😴' },
    { id: '12', label: 'I am hungry',  symbol: '🍽️' },
    { id: '13', label: 'Drink',        symbol: '🥤' },
    { id: '14', label: 'Toilet',       symbol: '🚽' },
    { id: '15', label: 'Music',        symbol: '🎵' },
    { id: '16', label: 'Outside',      symbol: '🌳' },
  ],
};

/**
 * Render the board grid into container.
 * Distributes cells into rows of `state.cols` width.
 * Each cell button carries data-scan-row, data-scan-cell, data-cell-id,
 * and aria-label for accessibility and scan-engine discovery.
 */
export function renderBoard(state: BoardState, container: HTMLElement): void {
  container.innerHTML = '';
  container.style.setProperty('--cols', String(state.cols));

  const rowCount = Math.ceil(state.cells.length / state.cols);

  for (let r = 0; r < rowCount; r++) {
    const rowEl = document.createElement('div');
    rowEl.className = 'sk-row tg-row';
    rowEl.setAttribute('data-scan-row', String(r));

    const start = r * state.cols;
    const slice = state.cells.slice(start, start + state.cols);

    for (const cell of slice) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sk-cell tg-cell';
      btn.setAttribute('data-scan-cell', '');
      btn.setAttribute('data-cell-id', cell.id);
      btn.setAttribute('data-action', 'speak');
      btn.setAttribute('aria-label', cell.label);

      const symbolEl = document.createElement('span');
      symbolEl.className = 'tg-cell__symbol';
      symbolEl.setAttribute('aria-hidden', 'true');
      symbolEl.textContent = cell.symbol;

      const labelEl = document.createElement('span');
      labelEl.className = 'tg-cell__label';
      labelEl.textContent = cell.label;

      btn.appendChild(symbolEl);
      btn.appendChild(labelEl);
      rowEl.appendChild(btn);
    }

    container.appendChild(rowEl);
  }
}

/** Update a single cell in a board state (immutably). */
export function updateCell(
  state: BoardState,
  id: string,
  patch: Partial<Pick<BoardCell, 'label' | 'symbol'>>,
): BoardState {
  return {
    ...state,
    cells: state.cells.map((c) => (c.id === id ? { ...c, ...patch } : c)),
  };
}
