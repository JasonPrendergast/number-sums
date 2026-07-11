import type { Difficulty, Puzzle } from './types';

const MIN_SIZE = 5;

const DIFFICULTY_PRESETS: Record<
  Difficulty,
  { size: number; keepRate: number }
> = {
  easy: { size: 5, keepRate: 0.45 },
  medium: { size: 6, keepRate: 0.55 },
  hard: { size: 7, keepRate: 0.65 },
  extraHard: { size: 8, keepRate: 0.7 },
  brutal: { size: 9, keepRate: 0.75 },
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Generate a puzzle by filling digits and deriving targets from a random keep-mask. Min 5×5. */
export function generate(
  rows: number,
  cols: number,
  keepRate = 0.55,
): Puzzle {
  rows = Math.max(MIN_SIZE, rows);
  cols = Math.max(MIN_SIZE, cols);

  const values: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => randInt(1, 9)),
  );

  const keep: boolean[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => Math.random() < keepRate),
  );

  for (let r = 0; r < rows; r++) {
    if (!keep[r].some(Boolean)) {
      keep[r][randInt(0, cols - 1)] = true;
    }
  }
  for (let c = 0; c < cols; c++) {
    if (!keep.some((row) => row[c])) {
      keep[randInt(0, rows - 1)][c] = true;
    }
  }

  const rowTargets = values.map((row, r) =>
    row.reduce((sum, v, c) => (keep[r][c] ? sum + v : sum), 0),
  );
  const colTargets = Array.from({ length: cols }, (_, c) =>
    values.reduce((sum, row, r) => (keep[r][c] ? sum + row[c] : sum), 0),
  );

  return {
    id: `gen-${rows}x${cols}-${Date.now()}`,
    rows,
    cols,
    values,
    rowTargets,
    colTargets,
  };
}

export function generateByDifficulty(difficulty: Difficulty): Puzzle {
  const { size, keepRate } = DIFFICULTY_PRESETS[difficulty];
  return generate(size, size, keepRate);
}
