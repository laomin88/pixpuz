import type {
  PlatformAdapter,
  PickImageSource,
  LocalSettings,
  SoundEvent,
  HapticEvent,
  BestScores,
  ShareInput,
  ShareResult,
  BestScore,
} from '../adapter';

const STORAGE_KEYS = {
  BEST_SCORES: 'pixpuz.bestScores.v1',
  SETTINGS: 'pixpuz.settings.v1',
};

const DEFAULT_SETTINGS: LocalSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
};

/**
 * Web implementation of PlatformAdapter
 *
 * Uses standard Web APIs:
 * - File input for image selection
 * - Web Share API for sharing
 * - localStorage for persistence
 * - Web Audio API for sound
 * - navigator.vibrate for haptics
 */
export class WebPlatformAdapter implements PlatformAdapter {
  private audioContext: AudioContext | null = null;

  async pickImage(source: PickImageSource): Promise<File | null> {
    return new Promise((resolve) => {
      // Create and append input element
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.style.display = 'none';

      // Set capture attribute for camera
      if (source === 'camera') {
        input.capture = 'environment';
      }

      // Handle file selection
      input.onchange = (e) => {
        const target = e.target as HTMLInputElement;
        const file = target.files?.[0] || null;
        document.body.removeChild(input);
        resolve(file);
      };

      // Handle cancellation
      input.oncancel = () => {
        document.body.removeChild(input);
        resolve(null);
      };

      // Append and trigger click
      document.body.appendChild(input);
      input.click();
    });
  }

  async shareImage(input: ShareInput): Promise<ShareResult> {
    // Try Web Share API with file
    if (navigator.share) {
      try {
        // Convert data URL to Blob
        const response = await fetch(input.imageDataUrl);
        const blob = await response.blob();
        const file = new File([blob], 'pixpuz-result.png', { type: 'image/png' });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'PixPuz',
            text: input.text,
          });
          return { success: true, method: 'file' };
        }
      } catch (error) {
        // Continue to text sharing
        if ((error as Error).name === 'AbortError') {
          return { success: false, method: 'cancelled' };
        }
      }
    }

    // Try Web Share API with text only
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'PixPuz',
          text: input.text,
        });
        return { success: true, method: 'text' };
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          return { success: false, method: 'cancelled' };
        }
      }
    }

    // Fallback: download the image
    try {
      const link = document.createElement('a');
      link.href = input.imageDataUrl;
      link.download = 'pixpuz-result.png';
      link.click();
      return { success: true, method: 'download' };
    } catch {
      return { success: false, method: 'download' };
    }
  }

  async readBestScores(): Promise<BestScores> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BEST_SCORES);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  async writeBestScores(scores: BestScores): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEYS.BEST_SCORES, JSON.stringify(scores));
    } catch {
      // Silently fail if localStorage is unavailable
    }
  }

  async readSettings(): Promise<LocalSettings> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  async writeSettings(settings: LocalSettings): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Silently fail if localStorage is unavailable
    }
  }

  async playSound(event: SoundEvent): Promise<void> {
    const settings = await this.readSettings();
    if (!settings.soundEnabled) return;

    this.initAudioContext();

    if (!this.audioContext) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    const soundConfig = this.getSoundConfig(event);
    osc.frequency.value = soundConfig.frequency;
    osc.type = soundConfig.type;

    gain.gain.setValueAtTime(soundConfig.gain, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + soundConfig.duration,
    );

    osc.start(this.audioContext.currentTime);
    osc.stop(this.audioContext.currentTime + soundConfig.duration);
  }

  async impact(event: HapticEvent): Promise<void> {
    const settings = await this.readSettings();
    if (!settings.hapticsEnabled) return;

    if (!navigator.vibrate) return;

    const pattern = this.getVibrationPattern(event);
    if (pattern) {
      navigator.vibrate(pattern);
    }
  }

  private initAudioContext(): void {
    if (!this.audioContext) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioContextClass();
    }

    // Resume audio context if suspended (browser auto-play policy)
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  private getSoundConfig(event: SoundEvent): {
    frequency: number;
    type: OscillatorType;
    gain: number;
    duration: number;
  } {
    const configs: Record<SoundEvent, { frequency: number; type: OscillatorType; gain: number; duration: number }> =
      {
        button: { frequency: 800, type: 'sine', gain: 0.1, duration: 0.1 },
        tileSelect: { frequency: 1200, type: 'square', gain: 0.05, duration: 0.05 },
        tileSwap: { frequency: 600, type: 'triangle', gain: 0.1, duration: 0.08 },
        tileCorrect: { frequency: 1000, type: 'sine', gain: 0.08, duration: 0.15 },
        peek: { frequency: 400, type: 'sine', gain: 0.05, duration: 0.1 },
        complete: { frequency: 880, type: 'sine', gain: 0.15, duration: 0.3 },
        error: { frequency: 200, type: 'sawtooth', gain: 0.05, duration: 0.2 },
      };

    return configs[event];
  }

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
