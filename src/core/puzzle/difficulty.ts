import type { Difficulty, DifficultyConfig } from './types';

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    gridSize: 3,
    previewDuration: 3000,
    peeksAllowed: 3,
    shuffleSwaps: 10,
    minMisplaced: 6,
  },
  normal: {
    gridSize: 4,
    previewDuration: 3000,
    peeksAllowed: 2,
    shuffleSwaps: 24,
    minMisplaced: 12,
  },
  hard: {
    gridSize: 5,
    previewDuration: 2500,
    peeksAllowed: 1,
    shuffleSwaps: 45,
    minMisplaced: 20,
  },
} as const;
