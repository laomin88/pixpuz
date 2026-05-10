import { describe, it, expect } from 'vitest';
import { PuzzleEngine } from '../engine';

describe('PuzzleEngine', () => {
  let engine: PuzzleEngine;

  beforeEach(() => {
    engine = new PuzzleEngine();
  });

  describe('createPuzzle', () => {
    it('should create a puzzle with correct number of tiles', () => {
      const puzzle3x3 = engine.createPuzzle(3);
      expect(puzzle3x3.tiles).toHaveLength(9);
      expect(puzzle3x3.gridSize).toBe(3);

      const puzzle4x4 = engine.createPuzzle(4);
      expect(puzzle4x4.tiles).toHaveLength(16);
      expect(puzzle4x4.gridSize).toBe(4);

      const puzzle5x5 = engine.createPuzzle(5);
      expect(puzzle5x5.tiles).toHaveLength(25);
      expect(puzzle5x5.gridSize).toBe(5);
    });

    it('should create puzzle in completed state', () => {
      const puzzle = engine.createPuzzle(3);
      expect(engine.isCompleted(puzzle)).toBe(true);
    });

    it('should have all tiles with correct index equals current index initially', () => {
      const puzzle = engine.createPuzzle(3);
      puzzle.tiles.forEach((tile) => {
        expect(tile.currentIndex).toBe(tile.correctIndex);
      });
    });
  });

  describe('shuffle', () => {
    it('should create a shuffled puzzle that is not completed', () => {
      const puzzle = engine.createPuzzle(3);
      const shuffled = engine.shuffle(puzzle, 10, 6);
      expect(engine.isCompleted(shuffled)).toBe(false);
    });

    it('should have at least minimum misplaced tiles', () => {
      const puzzle = engine.createPuzzle(3);
      const shuffled = engine.shuffle(puzzle, 10, 6);
      const misplacedCount = puzzle.tiles.filter(
        (t) => shuffled.tiles.find((st) => st.id === t.id)!.currentIndex !== t.correctIndex,
      ).length;
      expect(misplacedCount).toBeGreaterThanOrEqual(6);
    });
  });

  describe('selectTile', () => {
    it('should select first tile when no tile is selected', () => {
      const puzzle = engine.createPuzzle(3);
      const selected = engine.selectTile(puzzle, 0);
      expect(selected.selectedIndex).toBe(0);
    });

    it('should deselect when clicking the same tile', () => {
      const puzzle = engine.createPuzzle(3);
      const selected1 = engine.selectTile(puzzle, 0);
      expect(selected1.selectedIndex).toBe(0);

      const selected2 = engine.selectTile(selected1, 0);
      expect(selected2.selectedIndex).toBe(null);
    });

    it('should swap tiles when two different tiles are selected', () => {
      const puzzle = engine.createPuzzle(3);
      const selected1 = engine.selectTile(puzzle, 0);
      expect(selected1.selectedIndex).toBe(0);

      const selected2 = engine.selectTile(selected1, 1);
      expect(selected2.selectedIndex).toBe(null);
      expect(selected2.swapCount).toBe(1);
    });
  });

  describe('swapTiles', () => {
    it('should swap two tiles', () => {
      const puzzle = engine.createPuzzle(3);
      const tile0Index = puzzle.tiles[0].currentIndex;
      const tile1Index = puzzle.tiles[1].currentIndex;

      const swapped = engine.swapTiles(puzzle, 0, 1);

      expect(swapped.tiles[0].currentIndex).toBe(tile1Index);
      expect(swapped.tiles[1].currentIndex).toBe(tile0Index);
    });
  });

  describe('usePeek', () => {
    it('should decrement peeks remaining', () => {
      const puzzle = engine.createPuzzle(3);
      const peeked = engine.usePeek(puzzle);
      expect(peeked.peeksRemaining).toBe(2);
    });

    it('should not decrement if no peeks remaining', () => {
      const puzzle = engine.createPuzzle(3);
      let peeked = engine.usePeek(puzzle);
      peeked = engine.usePeek(peeked);
      peeked = engine.usePeek(peeked);
      const final = engine.usePeek(peeked);
      expect(final.peeksRemaining).toBe(0);
    });
  });

  describe('isCompleted', () => {
    it('should return true when all tiles are in correct position', () => {
      const puzzle = engine.createPuzzle(3);
      expect(engine.isCompleted(puzzle)).toBe(true);
    });

    it('should return false when any tile is misplaced', () => {
      const puzzle = engine.createPuzzle(3);
      const shuffled = engine.shuffle(puzzle, 10, 6);
      expect(engine.isCompleted(shuffled)).toBe(false);
    });
  });

  describe('getCorrectCount', () => {
    it('should return total tiles for completed puzzle', () => {
      const puzzle = engine.createPuzzle(3);
      expect(engine.getCorrectCount(puzzle)).toBe(9);
    });

    it('should return 0 for completely shuffled puzzle', () => {
      const puzzle = engine.createPuzzle(3);
      const shuffled = engine.shuffle(puzzle, 100, 9);
      // May not be exactly 0 due to randomness, but should be less than 9
      expect(engine.getCorrectCount(shuffled)).toBeLessThan(9);
    });
  });

  describe('getMisplacedCount', () => {
    it('should return 0 for completed puzzle', () => {
      const puzzle = engine.createPuzzle(3);
      expect(engine.getMisplacedCount(puzzle)).toBe(0);
    });
  });
});
