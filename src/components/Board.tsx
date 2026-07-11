import type { CellState, PlayMode, Puzzle } from '../game/types';
import { colSums, rowSums } from '../game/logic';

const CELL = 56;
const PAD = 4;

type BoardProps = {
  puzzle: Puzzle;
  cells: CellState[][];
  onCellAction: (row: number, col: number, mode: PlayMode) => void;
  /** When set (tablet), taps use this mode instead of left/right click. */
  playMode?: PlayMode;
};

export function Board({ puzzle, cells, onCellAction, playMode }: BoardProps) {
  const { rows, cols, values, rowTargets, colTargets } = puzzle;
  const width = (cols + 1) * CELL;
  const height = (rows + 1) * CELL;
  const currentRows = rowSums(puzzle, cells);
  const currentCols = colSums(puzzle, cells);

  return (
    <svg
      className="board"
      viewBox={`0 0 ${width} ${height}`}
      role="grid"
      aria-label="Number Sums board"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Corner */}
      <rect
        x={0}
        y={0}
        width={CELL}
        height={CELL}
        className="board-corner"
      />

      {/* Column targets */}
      {colTargets.map((target, c) => {
        const matched = currentCols[c] === target;
        const running = currentCols[c];
        const tx = (c + 1) * CELL;
        return (
          <g key={`ct-${c}`}>
            <rect
              x={tx}
              y={0}
              width={CELL}
              height={CELL}
              className={matched ? 'target-cell matched' : 'target-cell'}
            />
            {running > 0 && (
              <text
                x={tx + 8}
                y={10}
                className="running-total"
                dominantBaseline="hanging"
                textAnchor="start"
              >
                {running}
              </text>
            )}
            <text
              x={tx + CELL / 2}
              y={CELL / 2}
              className={matched ? 'target-text matched' : 'target-text'}
              dominantBaseline="central"
              textAnchor="middle"
            >
              {target}
            </text>
          </g>
        );
      })}

      {/* Row targets + playable cells */}
      {values.map((rowValues, r) => {
        const rowMatched = currentRows[r] === rowTargets[r];
        const running = currentRows[r];
        const ty = (r + 1) * CELL;
        return (
          <g key={`row-${r}`}>
            <rect
              x={0}
              y={ty}
              width={CELL}
              height={CELL}
              className={rowMatched ? 'target-cell matched' : 'target-cell'}
            />
            {running > 0 && (
              <text
                x={8}
                y={ty + 10}
                className="running-total"
                dominantBaseline="hanging"
                textAnchor="start"
              >
                {running}
              </text>
            )}
            <text
              x={CELL / 2}
              y={ty + CELL / 2}
              className={rowMatched ? 'target-text matched' : 'target-text'}
              dominantBaseline="central"
              textAnchor="middle"
            >
              {rowTargets[r]}
            </text>

            {rowValues.map((value, c) => {
              const state = cells[r][c];
              const cx = (c + 1) * CELL + CELL / 2;
              const cy = (r + 1) * CELL + CELL / 2;
              return (
                <g
                  key={`cell-${r}-${c}`}
                  className={`play-cell ${state}`}
                  role="gridcell"
                  tabIndex={0}
                  onClick={(e) => {
                    e.preventDefault();
                    onCellAction(r, c, playMode ?? 'circle');
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (playMode !== undefined) return;
                    onCellAction(r, c, 'erase');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onCellAction(r, c, playMode ?? 'circle');
                    } else if (
                      playMode === undefined &&
                      (e.key === 'Backspace' || e.key === 'Delete')
                    ) {
                      e.preventDefault();
                      onCellAction(r, c, 'erase');
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={(c + 1) * CELL + PAD / 2}
                    y={(r + 1) * CELL + PAD / 2}
                    width={CELL - PAD}
                    height={CELL - PAD}
                    rx={6}
                    className="play-rect"
                  />
                  {state === 'circled' && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={CELL / 2 - 10}
                      className="circle-mark"
                    />
                  )}
                  {state === 'erased' && (
                    <line
                      x1={cx - 12}
                      y1={cy}
                      x2={cx + 12}
                      y2={cy}
                      className="erase-mark"
                    />
                  )}
                  <text
                    x={cx}
                    y={cy}
                    className="cell-text"
                    dominantBaseline="central"
                    textAnchor="middle"
                  >
                    {value}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
