/**
 * ShareImageGenerator generates shareable images for completed puzzles
 */
export class ShareImageGenerator {
  private readonly width = 1080;
  private readonly height = 1440;
  private readonly padding = 60;
  private readonly headerHeight = 200;
  private readonly footerHeight = 250;

  /**
   * Generate a share image
   */
  async generate(input: {
    pixelatedImageUrl: string;
    difficulty: 'easy' | 'normal' | 'hard';
    elapsedTime: number;
    isNewRecord: boolean;
  }): Promise<Blob> {
    const canvas = document.createElement('canvas');
    canvas.width = this.width;
    canvas.height = this.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    // Load pixelated image
    const img = await this.loadImage(input.pixelatedImageUrl);

    // Draw background
    ctx.fillStyle = '#FFF7EC';
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw header
    this.drawHeader(ctx, input.difficulty);

    // Draw image
    this.drawImage(ctx, img);

    // Draw footer
    this.drawFooter(ctx, input.elapsedTime, input.isNewRecord, input.difficulty);

    // Convert to blob
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        },
        'image/png',
        0.95,
      );
    });
  }

  /**
   * Draw header with brand name
   */
  private drawHeader(ctx: CanvasRenderingContext2D, difficulty: string): void {
    const centerX = this.width / 2;

    // Draw logo (simplified pixel pattern)
    this.drawLogo(ctx, centerX, 80);

    // Draw title
    ctx.fillStyle = '#242424';
    ctx.font = 'bold 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PixPuz', centerX, 160);

    // Draw subtitle
    ctx.fillStyle = '#2424246E';
    ctx.font = '24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('照片像素拼图', centerX, 195);
  }

  /**
   * Draw simplified logo
   */
  private drawLogo(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const size = 80;
    const startX = x - size / 2;
    const startY = y - size / 2;
    const tileSize = size / 4;

    // Draw 4x4 grid with one accent tile
    ctx.fillStyle = '#242424';
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillRect(startX + col * tileSize, startY + row * tileSize, tileSize - 2, tileSize - 2);
      }
    }

    // Draw accent tile (slightly offset)
    ctx.fillStyle = '#FF6B5A';
    ctx.fillRect(startX + tileSize + 4, startY + tileSize + 4, tileSize - 2, tileSize - 2);
  }

  /**
   * Draw the pixelated image
   */
  private drawImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement): void {
    const imageWidth = this.width - this.padding * 2;
    const imageHeight = this.height - this.headerHeight - this.footerHeight - this.padding * 2;
    const startX = this.padding;
    const startY = this.headerHeight;

    // Calculate square size (fit within available space)
    const size = Math.min(imageWidth, imageHeight);
    const imageX = startX + (imageWidth - size) / 2;
    const imageY = startY + (imageHeight - size) / 2;

    // Draw rounded rectangle background for image
    ctx.fillStyle = '#FFFFFF';
    this.roundRect(ctx, imageX - 8, imageY - 8, size + 16, size + 16, 16);
    ctx.fill();

    // Draw image
    ctx.drawImage(img, imageX, imageY, size, size);
  }

  /**
   * Draw footer with time and stats
   */
  private drawFooter(
    ctx: CanvasRenderingContext2D,
    elapsedTime: number,
    isNewRecord: boolean,
    difficulty: string,
  ): void {
    const footerY = this.height - this.footerHeight + 80;
    const centerX = this.width / 2;

    // Format time
    const minutes = Math.floor(elapsedTime / 60000);
    const seconds = Math.floor((elapsedTime % 60000) / 1000);
    const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Draw time
    ctx.fillStyle = '#35D6A6';
    ctx.font = 'bold 64px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(timeStr, centerX, footerY);

    // Draw difficulty
    const difficultyLabels: Record<string, string> = {
      easy: '简单 3×3',
      normal: '普通 4×4',
      hard: '困难 5×5',
    };
    ctx.fillStyle = '#2424246E';
    ctx.font = '28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(difficultyLabels[difficulty], centerX, footerY + 50);

    // Draw new record badge
    if (isNewRecord) {
      const badgeY = footerY - 80;
      ctx.fillStyle = '#FF6B5A';
      this.roundRect(ctx, centerX - 80, badgeY - 25, 160, 50, 25);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText('🏆 新纪录', centerX, badgeY + 8);
    }

    // Draw brand at bottom
    ctx.fillStyle = '#24242432';
    ctx.font = '20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('PixPuz - 照片像素拼图', centerX, this.height - 40);
  }

  /**
   * Helper to draw rounded rectangle
   */
  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  /**
   * Load an image from URL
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
   * Generate data URL from blob
   */
  static async toDataURL(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read blob'));
      reader.readAsDataURL(blob);
    });
  }
}
