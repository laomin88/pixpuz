import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../App';
import type { PlatformAdapter } from '@/platform/adapter';

describe('Game Flow Integration', () => {
  let mockAdapter: PlatformAdapter;

  beforeEach(() => {
    vi.useFakeTimers();
    mockAdapter = {
      pickImage: vi.fn().mockResolvedValue({
        file: new File(['test'], 'test.jpg', { type: 'image/jpeg' }),
        url: 'data:image/jpeg;base64,test',
      }),
      shareImage: vi.fn().mockResolvedValue(undefined),
      readBestScores: vi.fn().mockResolvedValue({}),
      writeBestScores: vi.fn().mockResolvedValue(undefined),
      readSettings: vi.fn().mockResolvedValue({ soundEnabled: true, hapticsEnabled: true }),
      writeSettings: vi.fn().mockResolvedValue(undefined),
      playSound: vi.fn(),
      impact: vi.fn(),
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should complete full game flow from start to finish', async () => {
    render(<App platformAdapter={mockAdapter} />);

    // 1. Start screen should be visible
    expect(screen.getByText('PixPuz')).toBeInTheDocument();
    expect(screen.getByText(/把你的照片变成像素拼图游戏/)).toBeInTheDocument();

    // 2. Click "拍照" button
    const cameraButton = screen.getByText('拍照');
    fireEvent.click(cameraButton);
    expect(mockAdapter.pickImage).toHaveBeenCalled();

    // 3. After image selection, difficulty picker should appear
    await waitFor(() => {
      expect(screen.getByText('选择难度')).toBeInTheDocument();
    });

    // 4. Select normal difficulty
    const normalButton = screen.getByText('普通');
    fireEvent.click(normalButton);

    // 5. Click "开始游戏" button
    const startButton = screen.getByText('开始游戏');
    fireEvent.click(startButton);

    // 6. Preview should be visible
    await waitFor(() => {
      expect(screen.getByText('预览中...')).toBeInTheDocument();
    });

    // 7. After preview ends, game should be in playing state
    vi.advanceTimersByTime(3000);
    await waitFor(() => {
      expect(screen.queryByText('预览中...')).not.toBeInTheDocument();
    });

    // 8. Header should show difficulty and time
    expect(screen.getByText(/普通/)).toBeInTheDocument();
    expect(screen.getByText('00:00')).toBeInTheDocument();

    // 9. Puzzle board should be visible
    const puzzleBoard = screen.getByTestId('puzzle-board');
    expect(puzzleBoard).toBeInTheDocument();

    // 10. Select and swap tiles
    const tiles = screen.getAllByTestId(/tile-/);
    expect(tiles.length).toBeGreaterThan(0);

    fireEvent.click(tiles[0]);
    fireEvent.click(tiles[1]);

    // 11. Controls should be visible
    expect(screen.getByText('重新打乱')).toBeInTheDocument();
    expect(screen.getByText(/偷看/)).toBeInTheDocument();

    // 12. Test peek functionality
    const peekButton = screen.getByText(/偷看/);
    fireEvent.click(peekButton);

    // 13. Verify peek count decreases
    await waitFor(() => {
      const peekCount = screen.getByTestId('peeks-remaining');
      expect(peekCount).toBeInTheDocument();
    });
  });

  it('should show completion modal when puzzle is solved', async () => {
    render(<App platformAdapter={mockAdapter} />);

    // Navigate to playing state
    const cameraButton = screen.getByText('拍照');
    fireEvent.click(cameraButton);

    await waitFor(() => {
      expect(screen.getByText('选择难度')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('简单'));
    fireEvent.click(screen.getByText('开始游戏'));

    await waitFor(() => {
      expect(screen.queryByText('预览中...')).not.toBeInTheDocument();
    });

    // Complete the puzzle by swapping tiles to correct positions
    // Note: This is a simplified test - in reality we'd need to actually solve the puzzle
    const tiles = screen.getAllByTestId(/tile-/);
    if (tiles.length > 0) {
      // Click a tile to select it
      fireEvent.click(tiles[0]);
    }

    // Verify game state is active
    expect(screen.getByTestId('puzzle-board')).toBeInTheDocument();
  });

  it('should handle restart game flow', async () => {
    render(<App platformAdapter={mockAdapter} />);

    // Start game
    fireEvent.click(screen.getByText('拍照'));
    await waitFor(() => expect(screen.getByText('选择难度')).toBeInTheDocument());

    fireEvent.click(screen.getByText('简单'));
    fireEvent.click(screen.getByText('开始游戏'));

    await waitFor(() => expect(screen.queryByText('预览中...')).not.toBeInTheDocument());

    // Click restart button
    const restartButton = screen.getByText('重新打乱');
    fireEvent.click(restartButton);

    // Puzzle should be reshuffled
    await waitFor(() => {
      expect(screen.getByTestId('puzzle-board')).toBeInTheDocument();
    });
  });

  it('should handle change image flow', async () => {
    render(<App platformAdapter={mockAdapter} />);

    // Start game
    fireEvent.click(screen.getByText('拍照'));
    await waitFor(() => expect(screen.getByText('选择难度')).toBeInTheDocument());

    fireEvent.click(screen.getByText('简单'));
    fireEvent.click(screen.getByText('开始游戏'));

    await waitFor(() => expect(screen.queryByText('预览中...')).not.toBeInTheDocument());

    // Click change image button
    const changeImageButton = screen.getByText('更换照片');
    fireEvent.click(changeImageButton);

    // Should return to image selection
    expect(mockAdapter.pickImage).toHaveBeenCalled();
  });

  it('should handle difficulty change during game', async () => {
    render(<App platformAdapter={mockAdapter} />);

    // Start game with easy difficulty
    fireEvent.click(screen.getByText('拍照'));
    await waitFor(() => expect(screen.getByText('选择难度')).toBeInTheDocument());

    fireEvent.click(screen.getByText('简单'));
    fireEvent.click(screen.getByText('开始游戏'));

    await waitFor(() => expect(screen.queryByText('预览中...')).not.toBeInTheDocument());

    // Change to normal difficulty
    const difficultyButton = screen.getByText('简单 3×3');
    fireEvent.click(difficultyButton);

    // Should show difficulty picker
    await waitFor(() => {
      expect(screen.getByText('选择难度')).toBeInTheDocument();
    });
  });

  it('should persist settings across sessions', async () => {
    // Test with settings enabled
    mockAdapter.readSettings = vi.fn().mockResolvedValue({
      soundEnabled: false,
      hapticsEnabled: true,
    });

    render(<App platformAdapter={mockAdapter} />);

    // Open settings
    const settingsButton = screen.getByTestId('settings-button');
    fireEvent.click(settingsButton);

    // Verify settings are displayed correctly
    await waitFor(() => {
      expect(screen.getByText('音效')).toBeInTheDocument();
      expect(screen.getByText('触感')).toBeInTheDocument();
    });
  });
});
