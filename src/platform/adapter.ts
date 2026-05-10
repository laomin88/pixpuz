/**
 * Platform Adapter Interface
 *
 * This interface abstracts platform-specific capabilities to support both
 * Web (PWA) and Native (Capacitor) implementations.
 */

export type PickImageSource = 'camera' | 'gallery';

export type LocalSettings = {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
};

export type SoundEvent =
  | 'button'
  | 'tileSelect'
  | 'tileSwap'
  | 'tileCorrect'
  | 'peek'
  | 'complete'
  | 'error';

export type HapticEvent =
  | 'button'
  | 'tileSelect'
  | 'tileSwap'
  | 'tileCorrect'
  | 'peek'
  | 'complete'
  | 'error';

export type BestScores = Partial<
  Record<'easy' | 'normal' | 'hard', BestScore>
>;

export type BestScore = {
  difficulty: 'easy' | 'normal' | 'hard';
  gridSize: 3 | 4 | 5;
  elapsedMs: number;
  achievedAt: string;
};

export type ShareInput = {
  imageDataUrl: string;
  text: string;
};

export type ShareResult = {
  success: boolean;
  method: 'file' | 'text' | 'download' | 'cancelled';
};

/**
 * PlatformAdapter interface
 *
 * All platform-specific capabilities should go through this interface.
 * This allows the core application logic to work with both Web and Native
 * implementations without code changes.
 */
export interface PlatformAdapter {
  /**
   * Pick an image from the specified source
   * @param source - 'camera' or 'gallery'
   * @returns File object or null if cancelled
   */
  pickImage(source: PickImageSource): Promise<File | null>;

  /**
   * Share an image with optional text
   * @param input - Image data URL and text to share
   * @returns Result of the share operation
   */
  shareImage(input: ShareInput): Promise<ShareResult>;

  /**
   * Read best scores from local storage
   */
  readBestScores(): Promise<BestScores>;

  /**
   * Write best scores to local storage
   */
  writeBestScores(scores: BestScores): Promise<void>;

  /**
   * Read local settings
   */
  readSettings(): Promise<LocalSettings>;

  /**
   * Write local settings
   */
  writeSettings(settings: LocalSettings): Promise<void>;

  /**
   * Play a sound effect
   * @param event - The type of sound event
   */
  playSound(event: SoundEvent): Promise<void>;

  /**
   * Trigger haptic feedback
   * @param event - The type of haptic event
   */
  impact(event: HapticEvent): Promise<void>;
}
