import { useState, useCallback, useRef } from 'react';
import type { Difficulty } from '@/core/puzzle/types';
import { PuzzleEngine } from '@/core/puzzle/engine';
import { DIFFICULTY_CONFIG } from '@/core/puzzle/difficulty';

type GameStatus =
  | 'idle'
  | 'loadingImage'
  | 'processingImage'
  | 'configuring'
  | 'previewing'
  | 'playing'
  | 'peeking'
  | 'completed'
  | 'error';

interface GameState {
  status: GameStatus;
  difficulty: Difficulty;
  processedImage: string | null;
  puzzle: ReturnType<PuzzleEngine['createPuzzle']> | null;
  error: string | null;
  swapCount: number;
  peekCount: number;
  peeksRemaining: number;
}

export function useGameState() {
  const [state, setState] = useState<GameState>({
    status: 'idle',
    difficulty: 'easy',
    processedImage: null,
    puzzle: null,
    error: null,
    swapCount: 0,
    peekCount: 0,
    peeksRemaining: 3,
  });

  const engine = useRef(new PuzzleEngine());
  const previewTimeoutRef = useRef<number>();
  const peekTimeoutRef = useRef<number>();

  const setError = useCallback((error: string | null) => {
    setState((prev) => ({ ...prev, error, status: error ? 'error' : prev.status }));
  }, []);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    setState((prev) => ({ ...prev, difficulty }));
  }, []);

  const setProcessedImage = useCallback((imageDataUrl: string) => {
    setState((prev) => ({
      ...prev,
      processedImage: imageDataUrl,
      status: 'configuring',
    }));
  }, []);

  const startGame = useCallback(() => {
    if (!state.processedImage) return;

    const config = DIFFICULTY_CONFIG[state.difficulty];
    const puzzle = engine.current.createPuzzle(config.gridSize);

    setState((prev) => ({
      ...prev,
      puzzle,
      peeksRemaining: config.peeksAllowed,
      swapCount: 0,
      peekCount: 0,
      status: 'previewing',
    }));

    // Start preview
    previewTimeoutRef.current = window.setTimeout(() => {
      const shuffled = engine.current.shuffle(
        puzzle,
        config.shuffleSwaps,
        config.minMisplaced,
      );

      setState((prev) => ({
        ...prev,
        puzzle: shuffled,
        swapCount: 0,
        status: 'playing',
      }));
    }, config.previewDuration);
  }, [state.processedImage, state.difficulty]);

  const handleTileClick = useCallback((index: number) => {
    if (!state.puzzle || state.status !== 'playing') return;

    const newPuzzle = engine.current.selectTile(state.puzzle, index);
    const isCompleted = engine.current.isCompleted(newPuzzle);

    setState((prev) => ({
      ...prev,
      puzzle: newPuzzle,
      swapCount: newPuzzle.swapCount,
      status: isCompleted ? 'completed' : 'playing',
    }));
  }, [state.puzzle, state.status]);

  const usePeek = useCallback(() => {
    if (!state.puzzle || state.peeksRemaining <= 0 || state.status !== 'playing') return;

    const newPuzzle = engine.current.usePeek(state.puzzle);

    setState((prev) => ({
      ...prev,
      puzzle: newPuzzle,
      peekCount: newPuzzle.peekCount,
      peeksRemaining: newPuzzle.peeksRemaining,
      status: 'peeking',
    }));

    // End peek after 1 second
    peekTimeoutRef.current = window.setTimeout(() => {
      setState((prev) => {
        if (!prev.puzzle) return prev;
        const endPeekPuzzle = engine.current.endPeek(prev.puzzle);
        return { ...prev, puzzle: endPeekPuzzle, status: 'playing' };
      });
    }, 1000);
  }, [state.puzzle, state.peeksRemaining, state.status]);

  const restartGame = useCallback(() => {
    if (!state.puzzle) return;

    const config = DIFFICULTY_CONFIG[state.difficulty];
    const shuffled = engine.current.shuffle(
      state.puzzle,
      config.shuffleSwaps,
      config.minMisplaced,
    );

    setState((prev) => ({
      ...prev,
      puzzle: shuffled,
      swapCount: 0,
      peekCount: 0,
      peeksRemaining: config.peeksAllowed,
      status: 'playing',
    }));
  }, [state.puzzle, state.difficulty]);

  const resetToConfiguring = useCallback(() => {
    if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
    if (peekTimeoutRef.current) clearTimeout(peekTimeoutRef.current);

    setState((prev) => ({
      ...prev,
      status: 'configuring',
    }));
  }, []);

  const resetToIdle = useCallback(() => {
    if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
    if (peekTimeoutRef.current) clearTimeout(peekTimeoutRef.current);

    setState({
      status: 'idle',
      difficulty: 'easy',
      processedImage: null,
      puzzle: null,
      error: null,
      swapCount: 0,
      peekCount: 0,
      peeksRemaining: 3,
    });
  }, []);

  // Cleanup timeouts on unmount
  return {
    state,
    setError,
    setDifficulty,
    setProcessedImage,
    startGame,
    handleTileClick,
    usePeek,
    restartGame,
    resetToConfiguring,
    resetToIdle,
  };
}
