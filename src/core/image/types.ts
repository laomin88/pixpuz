export interface ImageProcessOptions {
  /** Target size for the output (default: 1024) */
  targetSize?: number;
  /** Pixel sampling size (default: 64) */
  pixelSize?: number;
  /** Color quantization levels per RGB channel (default: 16) */
  colorLevels?: number;
}

export interface ProcessedImage {
  /** Original image blob URL (temporary) */
  originalUrl: string;
  /** Pixelated image data URL */
  pixelatedDataUrl: string;
  /** Image width */
  width: number;
  /** Image height */
  height: number;
}

export type ImageProcessStatus = 'idle' | 'loading' | 'processing' | 'ready' | 'error';

export type ImageProcessError =
  | 'cancelled'
  | 'invalid_format'
  | 'decode_failed'
  | 'canvas_failed';
