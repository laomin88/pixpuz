import type { PlatformAdapter } from '../adapter';

// Lazy load Capacitor packages to avoid issues when not installed
let Camera: any = null;
let Share: any = null;
let Haptics: any = null;
let Preferences: any = null;

try {
  Camera = require('@capacitor/camera').Camera;
  Share = require('@capacitor/share').Share;
  Haptics = require('@capacitor/haptics').Haptics;
  Preferences = require('@capacitor/preferences').Preferences;
} catch {
  // Capacitor not installed, will use fallback
}

export class NativePlatformAdapter implements PlatformAdapter {
  async pickImage(): Promise<ProcessedImage> {
    try {
      const result = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        promptLabelHeader: '选择照片',
        promptLabelCancel: '取消',
        promptLabelPhoto: '相册',
        promptLabelPicture: '拍照',
      });

      const response = await fetch(result.webPath!);
      const blob = await response.blob();
      const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });

      return {
        file,
        url: result.webPath!,
      };
    } catch (error: any) {
      if (error?.message?.includes('User cancelled') || error?.message?.includes('canceled')) {
        throw { type: 'cancelled' };
      }
      throw { type: 'unknown' };
    }
  }

  async shareImage(imageUrl: string, text: string): Promise<void> {
    try {
      await Share.share({
        title: 'PixPuz',
        text: text,
        url: imageUrl,
      });
    } catch (error) {
      console.error('Share failed:', error);
      throw error;
    }
  }

  async readBestScores(): Promise<Record<string, any>> {
    const { value } = await Preferences.get({ key: 'bestScores' });
    return value ? JSON.parse(value) : {};
  }

  async writeBestScores(scores: Record<string, any>): Promise<void> {
    await Preferences.set({ key: 'bestScores', value: JSON.stringify(scores) });
  }

  async readSettings(): Promise<{ soundEnabled: boolean; hapticsEnabled: boolean }> {
    const { value } = await Preferences.get({ key: 'settings' });
    return value ? JSON.parse(value) : { soundEnabled: true, hapticsEnabled: true };
  }

  async writeSettings(settings: { soundEnabled: boolean; hapticsEnabled: boolean }): Promise<void> {
    await Preferences.set({ key: 'settings', value: JSON.stringify(settings) });
  }

  playSound(type: string): void {
    // Native apps can use Web Audio API (already supported)
    // Or integrate with native audio plugins for better performance
  }

  async impact(style: 'light' | 'medium' | 'heavy' = 'medium'): Promise<void> {
    const impactStyle =
      style === 'light' ? ImpactStyle.Light : style === 'heavy' ? ImpactStyle.Heavy : ImpactStyle.Medium;

    try {
      await Haptics.impact({ style: impactStyle });
    } catch (error) {
      // Silently fail if haptics not supported
    }
  }
}
