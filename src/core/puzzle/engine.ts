import type { Difficulty, PuzzleState, Tile } from './types';
import { DIFFICULTY_CONFIG } from './difficulty';

/**
 * PuzzleEngine handles all puzzle game logic:
 * - Creating puzzles from images
 * - Shuffling with solvability guarantee
 * - Tile selection and swapping
 * - Completion detection
 */
export class PuzzleEngine {
  /**
   * Create a new puzzle in completed state
   */
  createPuzzle(gridSize: 3 | 4 | 5): PuzzleState {
    const totalTiles = gridSize * gridSize;
    const tiles: Tile[] = [];

    for (let i = 0; i < totalTiles; i++) {
      tiles.push({
        id: i,
        correctIndex: i,
        currentIndex: i,
      });
    }

    return {
      gridSize,
      tiles,
      selectedIndex: null,
      swapCount: 0,
      peeksRemaining: DIFFICULTY_CONFIG.easy.peeksAllowed,
      peekCount: 0,
      status: 'configuring',
    };
  }

  /**
   * Shuffle the puzzle by performing random swaps
   * Guaranteed to be solvable (swaps are reversible)
   */
  shuffle(
    puzzle: PuzzleState,
    swaps: number,
    minMisplaced: number,
  ): PuzzleState {
    let state = { ...puzzle, tiles: [...puzzle.tiles] };
    let attempts = 0;
    const maxAttempts = 100;

    do {
      // Start from completed state
      state.tiles = this.createPuzzle(state.gridSize).tiles;

      // Perform random swaps
      for (let i = 0; i < swaps; i++) {
        const idx1 = this.getRandomIndex(state.tiles.length);
        let idx2 = this.getRandomIndex(state.tiles.length);

        // Ensure different positions
        while (idx2 === idx1) {
          idx2 = this.getRandomIndex(state.tiles.length);
        }

        state.tiles = this.swapTilesInArray(state.tiles, idx1, idx2);
      }

      attempts++;
      // Prevent infinite loop
      if (attempts >= maxAttempts) break;
    } while (
      this.isCompleted(state) ||
      this.getMisplacedCount(state) < minMisplaced
    );

    return {
      ...state,
      selectedIndex: null,
      swapCount: 0,
      status: 'playing',
    };
  }

  /**
   * Select a tile
   */
  selectTile(puzzle: PuzzleState, index: number): PuzzleState {
    const selectedIndex = puzzle.selectedIndex;

    // If clicking the same tile, deselect
    if (selectedIndex === index) {
      return {
        ...puzzle,
        selectedIndex: null,
      };
    }

    // If no tile selected, select this one
    if (selectedIndex === null) {
      return {
        ...puzzle,
        selectedIndex: index,
      };
    }

    // If a tile is already selected, swap them
    return this.swapTiles(puzzle, selectedIndex, index);
  }

  /**
   * Swap two tiles
   */
  swapTiles(puzzle: PuzzleState, index1: number, index2: number): PuzzleState {
    const newTiles = this.swapTilesInArray(puzzle.tiles, index1, index2);

    return {
      ...puzzle,
      tiles: newTiles,
      selectedIndex: null,
      swapCount: puzzle.swapCount + 1,
    };
  }

  /**
   * Use a peek
   */
  usePeek(puzzle: PuzzleState): PuzzleState {
    if (puzzle.peeksRemaining <= 0) {
      return puzzle;
    }

    return {
      ...puzzle,
      peeksRemaining: puzzle.peeksRemaining - 1,
      peekCount: puzzle.peekCount + 1,
      status: 'peeking',
    };
  }

  /**
   * End peek and return to playing
   */
  endPeek(puzzle: PuzzleState): PuzzleState {
    if (puzzle.status !== 'peeking') {
      return puzzle;
    }

    return {
      ...puzzle,
      status: 'playing',
    };
  }

  /**
   * Check if the puzzle is completed
   */
  isCompleted(puzzle: PuzzleState): boolean {
    return puzzle.tiles.every((tile) => tile.currentIndex === tile.correctIndex);
  }

  /**
   * Get the number of correctly placed tiles
   */
  getCorrectCount(puzzle: PuzzleState): number {
    return puzzle.tiles.filter((tile) => tile.currentIndex === tile.correctIndex).length;
  }

  /**
   * Get the number of misplaced tiles
   */
  getMisplacedCount(puzzle: PuzzleState): number {
    return puzzle.tiles.filter((tile) => tile.currentIndex !== tile.correctIndex).length;
  }

  /**
   * Get difficulty config for a given difficulty
   */
  getDifficultyConfig(difficulty: Difficulty) {
    return DIFFICULTY_CONFIG[difficulty];
  }

  /**
   * Swap two tiles by their currentIndex (visual positions)
   * Finds the actual array positions and swaps them
   */
  private swapTilesInArray(tiles: Tile[], currentIndex1: number, currentIndex2: number): Tile[] {
    // Find the actual array indices of the tiles with these currentIndex values
    const arrayIndex1 = tiles.findIndex((t) => t.currentIndex === currentIndex1);
    const arrayIndex2 = tiles.findIndex((t) => t.currentIndex === currentIndex2);

    if (arrayIndex1 === -1 || arrayIndex2 === -1 || arrayIndex1 === arrayIndex2) {
      return tiles; // Invalid swap
    }

    const newTiles = [...tiles];
    const tile1 = newTiles[arrayIndex1];
    const tile2 = newTiles[arrayIndex2];

    // Swap the tiles in the array and update their currentIndex
    newTiles[arrayIndex1] = { ...tile2, currentIndex: currentIndex1 };
    newTiles[arrayIndex2] = { ...tile1, currentIndex: currentIndex2 };

    return newTiles;
  }

  /**
   * Get a random index
   */
  private getRandomIndex(max: number): number {
    return Math.floor(Math.random() * max);
  }
}
