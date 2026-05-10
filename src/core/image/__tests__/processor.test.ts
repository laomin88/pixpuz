import { describe, it, expect, beforeEach } from 'vitest';
import { ImageProcessor } from '../processor';

describe('ImageProcessor', () => {
  let processor: ImageProcessor;

  beforeEach(() => {
    processor = new ImageProcessor();
  });

  it('should validate image file types', () => {
    const jpegFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
    const pngFile = new File([''], 'test.png', { type: 'image/png' });
    const webpFile = new File([''], 'test.webp', { type: 'image/webp' });
    const txtFile = new File([''], 'test.txt', { type: 'text/plain' });

    expect(ImageProcessor.isValidImageFile(jpegFile)).toBe(true);
    expect(ImageProcessor.isValidImageFile(pngFile)).toBe(true);
    expect(ImageProcessor.isValidImageFile(webpFile)).toBe(true);
    expect(ImageProcessor.isValidImageFile(txtFile)).toBe(false);
  });

  it('should return error messages for different error types', () => {
    expect(ImageProcessor.getErrorMessage('cancelled')).toBe('操作已取消');
    expect(ImageProcessor.getErrorMessage('invalid_format')).toBe('请选择图片文件');
    expect(ImageProcessor.getErrorMessage('decode_failed')).toBe('图片无法读取，请换一张');
    expect(ImageProcessor.getErrorMessage('canvas_failed')).toBe('图片处理失败，请重试');
  });
});
