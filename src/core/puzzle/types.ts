export type Difficulty = 'easy' | 'normal' | 'hard';

export type PuzzleStatus =
  | 'configuring' // 图片已处理，等待确认难度
  | 'previewing' // 开局预览中
  | 'playing' // 游戏进行中
  | 'peeking' // 偷看中
  | 'completed'; // 已完成

export interface Tile {
  id: number; // 唯一标识
  correctIndex: number; // 正确位置（0 到 gridSize*gridSize-1）
  currentIndex: number; // 当前位置
}

export interface PuzzleState {
  gridSize: 3 | 4 | 5;
  tiles: Tile[];
  selectedIndex: number | null;
  swapCount: number;
  peeksRemaining: number;
  peekCount: number;
  status: PuzzleStatus;
}

export interface DifficultyConfig {
  gridSize: 3 | 4 | 5;
  previewDuration: number; // 毫秒
  peeksAllowed: number;
  shuffleSwaps: number;
  minMisplaced: number;
}
