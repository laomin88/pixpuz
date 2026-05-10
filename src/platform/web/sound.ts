import type { SoundEvent } from '../adapter';

/**
 * SoundEngine handles sound effects using Web Audio API
 * Sounds are synthesized on the fly, no external files needed
 */
export class SoundEngine {
  private context: AudioContext | null = null;
  private enabled = true;

  /**
   * Initialize the audio context (must be called after user interaction)
   */
  init(): void {
    if (this.context) return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.context = new AudioContextClass();

    // Resume if suspended (browser auto-play policy)
    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  /**
   * Set whether sounds are enabled
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Check if sounds are enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Play a sound effect
   */
  async play(event: SoundEvent): Promise<void> {
    if (!this.enabled) return;

    this.init();

    if (!this.context) return;

    const config = this.getSoundConfig(event);
    this.playTone(config.frequency, config.type, config.duration, config.gain);
  }

  /**
   * Play a synthesized tone
   */
  private playTone(
    frequency: number,
    type: OscillatorType,
    duration: number,
    gain: number,
  ): void {
    if (!this.context) return;

    const osc = this.context.createOscillator();
    const gainNode = this.context.createGain();

    osc.connect(gainNode);
    gainNode.connect(this.context.destination);

    osc.frequency.value = frequency;
    osc.type = type;

    gainNode.gain.setValueAtTime(gain, this.context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

    osc.start(this.context.currentTime);
    osc.stop(this.context.currentTime + duration);
  }

  /**
   * Get sound configuration for an event
   */
  private getSoundConfig(event: SoundEvent): {
    frequency: number;
    type: OscillatorType;
    duration: number;
    gain: number;
  } {
    const configs: Record<
      SoundEvent,
      { frequency: number; type: OscillatorType; duration: number; gain: number }
    > = {
      button: { frequency: 800, type: 'sine', duration: 0.1, gain: 0.1 },
      tileSelect: { frequency: 1200, type: 'square', duration: 0.05, gain: 0.05 },
      tileSwap: { frequency: 600, type: 'triangle', duration: 0.08, gain: 0.1 },
      tileCorrect: { frequency: 1000, type: 'sine', duration: 0.15, gain: 0.08 },
      peek: { frequency: 400, type: 'sine', duration: 0.1, gain: 0.05 },
      complete: { frequency: 880, type: 'sine', duration: 0.3, gain: 0.15 },
      error: { frequency: 200, type: 'sawtooth', duration: 0.2, gain: 0.05 },
    };

    return configs[event];
  }
}
