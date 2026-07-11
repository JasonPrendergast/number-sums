import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createNewCampaignSave,
  formatTimer,
  loadCampaignSave,
  saveCampaignSave,
  scoreSolve,
} from '../game/campaign';
import { applyCellAction, emptyCells, isFailed, isSolved } from '../game/logic';
import { useIsTablet } from '../hooks/useIsTablet';
import type { CampaignSave, CellState, PlayMode } from '../game/types';
import { CAMPAIGN_LENGTH } from '../game/types';
import { Board } from './Board';

type CampaignModeProps = {
  initialSave: CampaignSave;
  onMenu: () => void;
};

export function CampaignMode({ initialSave, onMenu }: CampaignModeProps) {
  const isTablet = useIsTablet();
  const [save, setSave] = useState<CampaignSave>(initialSave);
  const [mode, setMode] = useState<PlayMode>('circle');
  const [cells, setCells] = useState<CellState[][]>(() =>
    emptyCells(
      initialSave.puzzles[initialSave.levelIndex].rows,
      initialSave.puzzles[initialSave.levelIndex].cols,
    ),
  );
  const [elapsed, setElapsed] = useState(0);
  const [complete, setComplete] = useState(false);
  const [showSolveOverlay, setShowSolveOverlay] = useState(false);
  const startedAt = useRef(Date.now());
  const scoredLevel = useRef<number | null>(null);

  const puzzle = save.puzzles[save.levelIndex];
  const levelOneBased = save.levelIndex + 1;

  const solved = useMemo(() => isSolved(puzzle, cells), [puzzle, cells]);
  const failed = useMemo(
    () => !solved && isFailed(puzzle, cells),
    [puzzle, cells, solved],
  );

  function persist(next: CampaignSave) {
    setSave(next);
    saveCampaignSave(next);
  }

  function startLevel(next: CampaignSave, index: number) {
    const p = next.puzzles[index];
    setCells(emptyCells(p.rows, p.cols));
    setElapsed(0);
    startedAt.current = Date.now();
    scoredLevel.current = null;
    setShowSolveOverlay(false);
    setComplete(false);
  }

  useEffect(() => {
    if (!save.timerEnabled || solved || failed || complete || showSolveOverlay) {
      return;
    }
    const id = window.setInterval(() => {
      setElapsed((Date.now() - startedAt.current) / 1000);
    }, 250);
    return () => window.clearInterval(id);
  }, [
    save.timerEnabled,
    solved,
    failed,
    complete,
    showSolveOverlay,
    save.levelIndex,
  ]);

  useEffect(() => {
    if (!solved || showSolveOverlay || complete) return;
    if (scoredLevel.current === save.levelIndex) return;
    scoredLevel.current = save.levelIndex;

    const seconds = (Date.now() - startedAt.current) / 1000;
    const gained = scoreSolve(levelOneBased, seconds, save.timerEnabled);
    const nextScore = save.score + gained;
    const next: CampaignSave = { ...save, score: nextScore };
    persist(next);

    if (save.levelIndex >= CAMPAIGN_LENGTH - 1) {
      setComplete(true);
    }
    setShowSolveOverlay(true);
  }, [solved, showSolveOverlay, complete, save, levelOneBased]);

  function handleCellAction(row: number, col: number, action: PlayMode) {
    if (solved || failed || complete || showSolveOverlay) return;
    setCells((prev) => applyCellAction(prev, row, col, action));
  }

  function handleBoardReset() {
    if (solved || failed || complete || showSolveOverlay) return;
    setCells(emptyCells(puzzle.rows, puzzle.cols));
    setElapsed(0);
    startedAt.current = Date.now();
  }

  function handleFailRestart() {
    const next: CampaignSave = {
      ...save,
      levelIndex: 0,
      score: 0,
    };
    persist(next);
    startLevel(next, 0);
  }

  function handleNext() {
    if (complete) {
      onMenu();
      return;
    }
    const nextIndex = save.levelIndex + 1;
    const next: CampaignSave = { ...save, levelIndex: nextIndex };
    persist(next);
    startLevel(next, nextIndex);
  }

  function toggleTimer() {
    const next = { ...save, timerEnabled: !save.timerEnabled };
    persist(next);
    if (next.timerEnabled) {
      startedAt.current = Date.now() - elapsed * 1000;
    }
  }

  function handleQuit() {
    saveCampaignSave(save);
    onMenu();
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">Number Sums</h1>
        <p className="subtitle">
          {isTablet
            ? 'Campaign — use Circle / Erase, then tap. Fail returns to level 1.'
            : 'Campaign — fail and you return to level 1.'}
        </p>
        <div className="campaign-hud">
          <span>
            Level {levelOneBased} / {CAMPAIGN_LENGTH}
          </span>
          <span>Score {save.score}</span>
          {save.timerEnabled && (
            <span className="campaign-timer">{formatTimer(elapsed)}</span>
          )}
        </div>
      </header>

      <main className="main">
        <div className="board-wrap">
          <Board
            puzzle={puzzle}
            cells={cells}
            onCellAction={handleCellAction}
            playMode={isTablet ? mode : undefined}
          />
          {showSolveOverlay && (
            <div className="win-overlay" role="status">
              <p className="win-text">
                {complete ? 'Campaign complete' : 'Solved'}
              </p>
              {complete && (
                <p className="overlay-score">Final score {save.score}</p>
              )}
              <button type="button" className="btn primary" onClick={handleNext}>
                {complete ? 'Menu' : 'Next'}
              </button>
            </div>
          )}
          {failed && !showSolveOverlay && (
            <div className="fail-overlay" role="alert">
              <p className="fail-text">Failed</p>
              <p className="overlay-score">Back to level 1</p>
              <button
                type="button"
                className="btn primary"
                onClick={handleFailRestart}
              >
                Restart from Level 1
              </button>
            </div>
          )}
        </div>

        <div className="toolbar">
          {isTablet && (
            <div className="mode-toggle" role="group" aria-label="Play mode">
              <button
                type="button"
                className={mode === 'circle' ? 'btn mode active' : 'btn mode'}
                onClick={() => setMode('circle')}
                aria-pressed={mode === 'circle'}
              >
                Circle
              </button>
              <button
                type="button"
                className={mode === 'erase' ? 'btn mode active' : 'btn mode'}
                onClick={() => setMode('erase')}
                aria-pressed={mode === 'erase'}
              >
                Erase
              </button>
            </div>
          )}
          <div className="mode-toggle" role="group" aria-label="Timer">
            <button
              type="button"
              className={save.timerEnabled ? 'btn mode active' : 'btn mode'}
              onClick={toggleTimer}
              aria-pressed={save.timerEnabled}
              disabled={showSolveOverlay || failed}
            >
              Timer {save.timerEnabled ? 'On' : 'Off'}
            </button>
          </div>
          <div className="actions">
            <button
              type="button"
              className="btn"
              onClick={handleBoardReset}
              disabled={solved || failed || complete || showSolveOverlay}
            >
              Reset
            </button>
            <button type="button" className="btn" onClick={handleQuit}>
              Menu
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export function startNewCampaign(): CampaignSave {
  const save = createNewCampaignSave(true);
  saveCampaignSave(save);
  return save;
}

export function continueCampaign(): CampaignSave | null {
  return loadCampaignSave();
}
