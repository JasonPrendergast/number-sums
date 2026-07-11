import type { CellState, PlayMode, Puzzle } from './types';

export function emptyCells(rows: number, cols: number): CellState[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 'idle' as CellState),
  );
}

/** Idle → circled/erased permanently. Marked cells are locked. */
export function applyCellAction(
  cells: CellState[][],
  row: number,
  col: number,
  mode: PlayMode,
): CellState[][] {
  if (cells[row][col] !== 'idle') return cells;
  const next = cells.map((r) => [...r]);
  next[row][col] = mode === 'circle' ? 'circled' : 'erased';
  return next;
}

export function rowSums(puzzle: Puzzle, cells: CellState[][]): number[] {
  return puzzle.values.map((rowValues, r) =>
    rowValues.reduce(
      (sum, value, c) => (cells[r][c] === 'circled' ? sum + value : sum),
      0,
    ),
  );
}

export function colSums(puzzle: Puzzle, cells: CellState[][]): number[] {
  return Array.from({ length: puzzle.cols }, (_, c) =>
    puzzle.values.reduce(
      (sum, rowValues, r) =>
        cells[r][c] === 'circled' ? sum + rowValues[c] : sum,
      0,
    ),
  );
}

function lineUnreachable(
  values: number[],
  states: CellState[],
  target: number,
): boolean {
  let circled = 0;
  let idle = 0;
  for (let i = 0; i < values.length; i++) {
    if (states[i] === 'circled') circled += values[i];
    else if (states[i] === 'idle') idle += values[i];
  }
  return circled > target || circled + idle < target;
}

/** True when any row/column can no longer reach its target. */
export function isFailed(puzzle: Puzzle, cells: CellState[][]): boolean {
  for (let r = 0; r < puzzle.rows; r++) {
    if (lineUnreachable(puzzle.values[r], cells[r], puzzle.rowTargets[r])) {
      return true;
    }
  }
  for (let c = 0; c < puzzle.cols; c++) {
    const values = puzzle.values.map((row) => row[c]);
    const states = cells.map((row) => row[c]);
    if (lineUnreachable(values, states, puzzle.colTargets[c])) {
      return true;
    }
  }
  return false;
}

export function isSolved(puzzle: Puzzle, cells: CellState[][]): boolean {
  const rows = rowSums(puzzle, cells);
  const cols = colSums(puzzle, cells);
  return (
    rows.every((sum, i) => sum === puzzle.rowTargets[i]) &&
    cols.every((sum, i) => sum === puzzle.colTargets[i])
  );
}
