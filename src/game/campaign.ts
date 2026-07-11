import { generateByDifficulty } from './generate';
import type { CampaignSave, Difficulty, Puzzle } from './types';
import { CAMPAIGN_LENGTH, CAMPAIGN_STORAGE_KEY } from './types';

function difficultyForLevel(levelOneBased: number): Difficulty {
  if (levelOneBased <= 20) return 'easy';
  if (levelOneBased <= 40) return 'medium';
  if (levelOneBased <= 60) return 'hard';
  if (levelOneBased <= 80) return 'extraHard';
  return 'brutal';
}

/** Build a fixed run of 99 puzzles with a difficulty ramp. */
export function buildCampaign(): Puzzle[] {
  return Array.from({ length: CAMPAIGN_LENGTH }, (_, i) => {
    const puzzle = generateByDifficulty(difficultyForLevel(i + 1));
    return { ...puzzle, id: `campaign-${i + 1}-${puzzle.id}` };
  });
}

export function createNewCampaignSave(timerEnabled = true): CampaignSave {
  return {
    puzzles: buildCampaign(),
    levelIndex: 0,
    score: 0,
    timerEnabled,
  };
}

/** Points for solving level `levelOneBased` in `seconds` (timer optional). */
export function scoreSolve(
  levelOneBased: number,
  seconds: number,
  timerEnabled: boolean,
): number {
  if (!timerEnabled) {
    return 100 * levelOneBased;
  }
  return Math.round(1000 * levelOneBased * (30 / (30 + Math.max(0, seconds))));
}

export function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export function loadCampaignSave(): CampaignSave | null {
  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as CampaignSave;
    if (
      !Array.isArray(data.puzzles) ||
      data.puzzles.length !== CAMPAIGN_LENGTH ||
      typeof data.levelIndex !== 'number' ||
      typeof data.score !== 'number' ||
      typeof data.timerEnabled !== 'boolean'
    ) {
      return null;
    }
    if (data.levelIndex < 0 || data.levelIndex >= CAMPAIGN_LENGTH) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function saveCampaignSave(save: CampaignSave): void {
  localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(save));
}

export function clearCampaignSave(): void {
  localStorage.removeItem(CAMPAIGN_STORAGE_KEY);
}

export function hasCampaignSave(): boolean {
  return loadCampaignSave() !== null;
}
