import type { PlatformAdapter, BestScore, BestScores } from '@/platform/adapter';

export interface ScoreUpdateResult {
  isNewRecord: boolean;
  bestScore: BestScore | null;
}

/**
 * ScoreManager handles best score tracking and comparison
 */
export class ScoreManager {
  constructor(private adapter: PlatformAdapter) {}

  /**
   * Get all best scores
   */
  async getBestScores(): Promise<BestScores> {
    return this.adapter.readBestScores();
  }

  /**
   * Get best score for a specific difficulty
   */
  async getBestScore(difficulty: 'easy' | 'normal' | 'hard'): Promise<BestScore | null> {
    const scores = await this.getBestScores();
    return scores[difficulty] || null;
  }

  /**
   * Update best score for a difficulty
   */
  async updateBestScore(
    difficulty: 'easy' | 'normal' | 'hard',
    gridSize: 3 | 4 | 5,
    elapsedMs: number,
  ): Promise<ScoreUpdateResult> {
    const scores = await this.getBestScores();
    const currentBest = scores[difficulty];

    const newScore: BestScore = {
      difficulty,
      gridSize,
      elapsedMs,
      achievedAt: new Date().toISOString(),
    };

    // Check if this is a new record
    const isNewRecord = !currentBest || elapsedMs < currentBest.elapsedMs;

    if (isNewRecord) {
      scores[difficulty] = newScore;
      await this.adapter.writeBestScores(scores);
    }

    return {
      isNewRecord,
      bestScore: isNewRecord ? newScore : currentBest || newScore,
    };
  }

  /**
   * Clear all best scores
   */
  async clearAllScores(): Promise<void> {
    await this.adapter.writeBestScores({});
  }

  /**
   * Clear best score for a specific difficulty
   */
  async clearScore(difficulty: 'easy' | 'normal' | 'hard'): Promise<void> {
    const scores = await this.getBestScores();
    delete scores[difficulty];
    await this.adapter.writeBestScores(scores);
  }
}
