import type { ImageProcessOptions, ProcessedImage, ImageProcessError } from './types';

const DEFAULT_OPTIONS: Required<ImageProcessOptions> = {
  targetSize: 1024,
  pixelSize: 64,
  colorLevels: 16,
};

/**
 * ImageProcessor handles all image processing operations:
 * - Reading images from files
 * - Cropping to square
 * - Compressing to target size
 */
export class ImageProcessor {
  /**
   * Process an image file and return the processed result
   */
  async processImage(
    file: File,
    options?: ImageProcessOptions,
  ): Promise<ProcessedImage> {
    const opts = { ...DEFAULT_OPTIONS, ...options };

    // Create original URL
    const originalUrl = URL.createObjectURL(file);

    try {
      // Load image
      const img = await this.loadImage(originalUrl);

      // Crop to square
      let canvas = this.cropToSquare(img);

      // Compress to target size
      canvas = this.compress(canvas, opts.targetSize);

      // Convert to data URL (no pixelation)
      const processedDataUrl = canvas.toDataURL('image/jpeg', 0.9);

      return {
        originalUrl,
        pixelatedDataUrl: processedDataUrl,
        width: canvas.width,
        height: canvas.height,
      };
    } catch (error) {
      URL.revokeObjectURL(originalUrl);
      throw error;
    }
  }

  /**
   * Load an image from a URL
   */
  private loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = url;
    });
  }

  /**
   * Crop image to a square centered on the image
   */
  private cropToSquare(img: HTMLImageElement): HTMLCanvasElement {
    const size = Math.min(img.width, img.height);
    const x = (img.width - size) / 2;
    const y = (img.height - size) / 2;

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');

    ctx.drawImage(img, x, y, size, size, 0, 0, size, size);

    return canvas;
  }

  /**
   * Compress image to target size (if larger)
   */
  private compress(canvas: HTMLCanvasElement, maxSize: number): HTMLCanvasElement {
    if (canvas.width <= maxSize && canvas.height <= maxSize) {
      return canvas;
    }

    const scale = Math.min(maxSize / canvas.width, maxSize / canvas.height);
    const newWidth = Math.round(canvas.width * scale);
    const newHeight = Math.round(canvas.height * scale);

    const result = document.createElement('canvas');
    result.width = newWidth;
    result.height = newHeight;

    const ctx = result.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');

    ctx.drawImage(canvas, 0, 0, newWidth, newHeight);

    return result;
  }

  /**
   * Validate if a file is a supported image format
   */
  static isValidImageFile(file: File): boolean {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    return validTypes.includes(file.type);
  }

  /**
   * Get error message for image processing errors
   */
  static getErrorMessage(error: ImageProcessError): string {
    const messages: Record<ImageProcessError, string> = {
      cancelled: '操作已取消',
      invalid_format: '请选择图片文件',
      decode_failed: '图片无法读取，请换一张',
      canvas_failed: '图片处理失败，请重试',
    };
    return messages[error];
  }
}
