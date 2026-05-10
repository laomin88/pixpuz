import { useRef, useState, useCallback, useEffect } from 'react';

/**
 * useTimer Hook
 *
 * Provides a timer that uses timestamps for accurate time measurement,
 * even when the page is in the background.
 */
export function useTimer() {
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number>();

  const tick = useCallback(() => {
    if (startTimeRef.current === null) return;
    const now = Date.now();
    setElapsed(now - startTimeRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const start = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);
    startTimeRef.current = Date.now() - elapsed;
    rafRef.current = requestAnimationFrame(tick);
  }, [isRunning, elapsed, tick]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
  }, []);

  const reset = useCallback(() => {
    stop();
    setElapsed(0);
    startTimeRef.current = null;
  }, [stop]);

  const setTime = useCallback((time: number) => {
    setElapsed(time);
    if (isRunning) {
      startTimeRef.current = Date.now() - time;
    }
  }, [isRunning]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return {
    elapsed,
    isRunning,
    start,
    stop,
    reset,
    setTime,
  };
}

/**
 * Format milliseconds to time string
 * - Under 1 hour: mm:ss
 * - 1 hour or more: hh:mm:ss
 */
export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
