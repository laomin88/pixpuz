import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ScoreManager } from '../manager';
import type { PlatformAdapter } from '@/platform/adapter';

describe('ScoreManager', () => {
  let manager: ScoreManager;
  let mockAdapter: PlatformAdapter;

  beforeEach(() => {
    mockAdapter = {
      pickImage: vi.fn(),
      shareImage: vi.fn(),
      readBestScores: vi.fn().mockResolvedValue({}),
      writeBestScores: vi.fn().mockResolvedValue(undefined),
      readSettings: vi.fn().mockResolvedValue({ soundEnabled: true, hapticsEnabled: true }),
      writeSettings: vi.fn().mockResolvedValue(undefined),
      playSound: vi.fn(),
      impact: vi.fn(),
    };
    manager = new ScoreManager(mockAdapter);
  });

  describe('getBestScores', () => {
    it('should return best scores from adapter', async () => {
      const scores = await manager.getBestScores();
      expect(mockAdapter.readBestScores).toHaveBeenCalled();
      expect(scores).toEqual({});
    });

    it('should get best score for specific difficulty', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({
        easy: { difficulty: 'easy', gridSize: 3, elapsedMs: 50000, achievedAt: '2024-01-01' },
      });

      const score = await manager.getBestScore('easy');
      expect(score).not.toBeNull();
      expect(score?.elapsedMs).toBe(50000);
    });

    it('should return null for difficulty with no score', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({});

      const score = await manager.getBestScore('normal');
      expect(score).toBeNull();
    });
  });

  describe('updateBestScore', () => {
    it('should create new record when no existing score', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({});

      const result = await manager.updateBestScore('easy', 3, 45000);

      expect(result.isNewRecord).toBe(true);
      expect(result.bestScore?.elapsedMs).toBe(45000);
      expect(mockAdapter.writeBestScores).toHaveBeenCalled();
    });

    it('should update when new time is better', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({
        easy: { difficulty: 'easy', gridSize: 3, elapsedMs: 50000, achievedAt: '2024-01-01' },
      });

      const result = await manager.updateBestScore('easy', 3, 45000);

      expect(result.isNewRecord).toBe(true);
      expect(result.bestScore?.elapsedMs).toBe(45000);
    });

    it('should not update when new time is worse', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({
        easy: { difficulty: 'easy', gridSize: 3, elapsedMs: 40000, achievedAt: '2024-01-01' },
      });

      const result = await manager.updateBestScore('easy', 3, 45000);

      expect(result.isNewRecord).toBe(false);
      expect(result.bestScore?.elapsedMs).toBe(40000);
    });

    it('should not update when times are equal', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({
        easy: { difficulty: 'easy', gridSize: 3, elapsedMs: 45000, achievedAt: '2024-01-01' },
      });

      const result = await manager.updateBestScore('easy', 3, 45000);

      expect(result.isNewRecord).toBe(false);
    });
  });

  describe('clearAllScores', () => {
    it('should clear all scores', async () => {
      await manager.clearAllScores();
      expect(mockAdapter.writeBestScores).toHaveBeenCalledWith({});
    });
  });

  describe('clearScore', () => {
    it('should clear score for specific difficulty', async () => {
      vi.mocked(mockAdapter.readBestScores).mockResolvedValue({
        easy: { difficulty: 'easy', gridSize: 3, elapsedMs: 50000, achievedAt: '2024-01-01' },
        normal: { difficulty: 'normal', gridSize: 4, elapsedMs: 60000, achievedAt: '2024-01-01' },
      });

      await manager.clearScore('easy');

      const writeCall = vi.mocked(mockAdapter.writeBestScores).mock.calls[0][0];
      expect(writeCall.easy).toBeUndefined();
      expect(writeCall.normal).toBeDefined();
    });
  });
});
