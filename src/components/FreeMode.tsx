import { useMemo, useState } from 'react';
import { generateByDifficulty } from '../game/generate';
import { applyCellAction, emptyCells, isFailed, isSolved } from '../game/logic';
import type { CellState, Difficulty, PlayMode, Puzzle } from '../game/types';
import { Board } from './Board';

const DIFFICULTIES: Difficulty[] = [
  'easy',
  'medium',
  'hard',
  'extraHard',
  'brutal',
];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  extraHard: 'Extra hard',
  brutal: 'Brutal',
};

type FreeModeProps = {
  onMenu: () => void;
};

export function FreeMode({ onMenu }: FreeModeProps) {
  const initial = useMemo(() => generateByDifficulty('easy'), []);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [puzzle, setPuzzle] = useState<Puzzle>(initial);
  const [cells, setCells] = useState<CellState[][]>(() =>
    emptyCells(initial.rows, initial.cols),
  );

  const solved = useMemo(() => isSolved(puzzle, cells), [puzzle, cells]);
  const failed = useMemo(
    () => !solved && isFailed(puzzle, cells),
    [puzzle, cells, solved],
  );

  function loadPuzzle(next: Puzzle) {
    setPuzzle(next);
    setCells(emptyCells(next.rows, next.cols));
  }

  function handleCellAction(row: number, col: number, mode: PlayMode) {
    if (solved || failed) return;
    setCells((prev) => applyCellAction(prev, row, col, mode));
  }

  function handleReset() {
    setCells(emptyCells(puzzle.rows, puzzle.cols));
  }

  function handleNewPuzzle() {
    loadPuzzle(generateByDifficulty(difficulty));
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">Number Sums</h1>
        <p className="subtitle">
          Free Mode — left-click to circle, right-click to erase. Marks are
          permanent.
        </p>
      </header>

      <main className="main">
        <div className="board-wrap">
          <Board
            puzzle={puzzle}
            cells={cells}
            onCellAction={handleCellAction}
          />
          {solved && (
            <div className="win-overlay" role="status">
              <p className="win-text">Solved</p>
              <button
                type="button"
                className="btn primary"
                onClick={handleNewPuzzle}
              >
                Next
              </button>
            </div>
          )}
          {failed && (
            <div className="fail-overlay" role="alert">
              <p className="fail-text">Failed</p>
              <div className="overlay-actions">
                <button type="button" className="btn" onClick={handleReset}>
                  Retry
                </button>
                <button
                  type="button"
                  className="btn primary"
                  onClick={handleNewPuzzle}
                >
                  New puzzle
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="toolbar">
          <div
            className="mode-toggle"
            role="group"
            aria-label="New puzzle difficulty"
          >
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                className={difficulty === d ? 'btn mode active' : 'btn mode'}
                onClick={() => setDifficulty(d)}
                aria-pressed={difficulty === d}
              >
                {DIFFICULTY_LABELS[d]}
              </button>
            ))}
          </div>
          <div className="actions">
            <button type="button" className="btn" onClick={handleReset}>
              Reset
            </button>
            <button type="button" className="btn" onClick={handleNewPuzzle}>
              New puzzle
            </button>
            <button type="button" className="btn" onClick={onMenu}>
              Menu
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
