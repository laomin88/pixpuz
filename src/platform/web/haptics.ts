import type { HapticEvent } from '../adapter';

/**
 * HapticEngine handles haptic feedback using navigator.vibrate
 * Automatically falls back silently if not supported
 */
export class HapticEngine {
  private enabled = true;
  private supported: boolean;

  constructor() {
    this.supported = 'vibrate' in navigator;
  }

  /**
   * Check if haptics are supported
   */
  isSupported(): boolean {
    return this.supported;
  }

  /**
   * Set whether haptics are enabled
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Check if haptics are enabled
   */
  isEnabled(): boolean {
    return this.enabled && this.supported;
  }

  /**
   * Trigger haptic feedback
   */
  impact(event: HapticEvent): void {
    if (!this.isEnabled()) return;

    const pattern = this.getVibrationPattern(event);
    if (pattern) {
      navigator.vibrate(pattern);
    }
  }

  /**
   * Get vibration pattern for an event
   */
  private getVibrationPattern(event: HapticEvent): number | number[] | null {
    const patterns: Record<HapticEvent, number | number[] | null> = {
      button: 10,
      tileSelect: 10,
      tileSwap: 10,
      tileCorrect: [10, 30, 10],
      peek: 10,
      complete: [10, 30, 10, 30, 10],
      error: [10, 10, 10],
    };

    return patterns[event];
  }
}
