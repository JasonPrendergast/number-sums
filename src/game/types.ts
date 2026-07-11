export type CellState = 'idle' | 'circled' | 'erased';

export type PlayMode = 'circle' | 'erase';

export type Difficulty =
  | 'easy'
  | 'medium'
  | 'hard'
  | 'extraHard'
  | 'brutal';

export type AppScreen = 'menu' | 'free' | 'campaign';

export type Puzzle = {
  id: string;
  rows: number;
  cols: number;
  values: number[][];
  rowTargets: number[];
  colTargets: number[];
};

export type CampaignSave = {
  puzzles: Puzzle[];
  levelIndex: number;
  score: number;
  timerEnabled: boolean;
};

export type GameState = {
  puzzle: Puzzle;
  cells: CellState[][];
  mode: PlayMode;
};

export const CAMPAIGN_LENGTH = 99;
export const CAMPAIGN_STORAGE_KEY = 'number-sums-campaign';
