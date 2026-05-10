import { useState, useEffect, useRef } from 'react';
import { SettingsProvider, useSettings } from '@/contexts/SettingsContext';
import { ImageProcessor } from '@/core/image/processor';
import { PuzzleEngine } from '@/core/puzzle/engine';
import { DIFFICULTY_CONFIG } from '@/core/puzzle/difficulty';
import { ScoreManager } from '@/core/score/manager';
import { useTimer, formatTime } from '@/core/timer/timer';
import { ShareImageGenerator } from '@/core/image/shareImageGenerator';
import { WebPlatformAdapter } from '@/platform/web/adapter';
import { SoundEngine } from '@/platform/web/sound';
import { HapticEngine } from '@/platform/web/haptics';

import { StartScreen } from '@/components/StartScreen';
import { Loading } from '@/components/Loading';
import { Header } from '@/components/Header';
import { PuzzleBoard } from '@/components/PuzzleBoard';
import { Controls } from '@/components/Controls';
import { ConfigScreen } from '@/components/ConfigScreen';
import { CompleteModal } from '@/components/CompleteModal';
import type { Difficulty, PuzzleState } from '@/core/puzzle/types';

type GameStatus =
  | 'idle'
  | 'loadingImage'
  | 'processingImage'
  | 'configuring'
  | 'previewing'
  | 'playing'
  | 'peeking'
  | 'completed';

function AppContent() {
  const { settings, updateSettings } = useSettings();

  const [status, setStatus] = useState<GameStatus>('idle');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [puzzle, setPuzzle] = useState<PuzzleState | null>(null);
  const [swapCount, setSwapCount] = useState(0);
  const [peekCount, setPeekCount] = useState(0);
  const [peeksRemaining, setPeeksRemaining] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [bestTime, setBestTime] = useState<number | null>(null);

  const { elapsed, start: startTimer, stop: stopTimer, reset: resetTimer } = useTimer();

  const adapter = useRef(new WebPlatformAdapter());
  const imageProcessor = useRef(new ImageProcessor());
  const puzzleEngine = useRef(new PuzzleEngine());
  const scoreManager = useRef(new ScoreManager(adapter.current));
  const shareImageGenerator = useRef(new ShareImageGenerator());
  const soundEngine = useRef(new SoundEngine());
  const hapticEngine = useRef(new HapticEngine());

  const previewTimeoutRef = useRef<number>();
  const peekTimeoutRef = useRef<number>();

  // Initialize settings
  useEffect(() => {
    soundEngine.current.setEnabled(settings.soundEnabled);
    hapticEngine.current.setEnabled(settings.hapticsEnabled);
  }, [settings]);

  const playSound = async (event: 'button' | 'tileSelect' | 'tileSwap' | 'tileCorrect' | 'peek' | 'complete' | 'error') => {
    if (!settings.soundEnabled) return;
    await soundEngine.current.play(event);
  };

  const impact = (event: 'button' | 'tileSelect' | 'tileSwap' | 'tileCorrect' | 'peek' | 'complete' | 'error') => {
    if (!settings.hapticsEnabled) return;
    hapticEngine.current.impact(event);
  };

  const handleSelectFromGallery = async () => {
    setError(null);
    setStatus('loadingImage');
    await playSound('button');
    impact('button');

    try {
      const file = await adapter.current.pickImage('gallery');
      if (!file) {
        setStatus('idle');
        return;
      }

      setStatus('processingImage');
      const result = await imageProcessor.current.processImage(file);
      setProcessedImage(result.pixelatedDataUrl);
      setStatus('configuring');
    } catch (err) {
      setError('图片处理失败，请重试');
      setStatus('error');
    }
  };

  const handleTakePhoto = async () => {
    setError(null);
    setStatus('loadingImage');
    await playSound('button');
    impact('button');

    try {
      const file = await adapter.current.pickImage('camera');
      if (!file) {
        setStatus('idle');
        return;
      }

      setStatus('processingImage');
      const result = await imageProcessor.current.processImage(file);
      setProcessedImage(result.pixelatedDataUrl);
      setStatus('configuring');
    } catch (err) {
      setError('图片处理失败，请重试');
      setStatus('error');
    }
  };

  const handleStartGame = () => {
    if (!processedImage) return;

    playSound('button');
    impact('button');

    const config = DIFFICULTY_CONFIG[difficulty];
    const newPuzzle = puzzleEngine.current.createPuzzle(config.gridSize);

    setPuzzle(newPuzzle);
    setPeeksRemaining(config.peeksAllowed);
    setSwapCount(0);
    setPeekCount(0);
    setStatus('previewing');

    previewTimeoutRef.current = window.setTimeout(() => {
      const shuffled = puzzleEngine.current.shuffle(
        newPuzzle,
        config.shuffleSwaps,
        config.minMisplaced,
      );

      setPuzzle(shuffled);
      setStatus('playing');
      startTimer();
    }, config.previewDuration);
  };

  const handleTileClick = (index: number) => {
    if (!puzzle || status !== 'playing') return;

    const newPuzzle = puzzleEngine.current.selectTile(puzzle, index);
    const isCompleted = puzzleEngine.current.isCompleted(newPuzzle);

    setPuzzle(newPuzzle);
    setSwapCount(newPuzzle.swapCount);

    if (puzzle.selectedIndex === null) {
      playSound('tileSelect');
      impact('tileSelect');
    } else {
      playSound('tileSwap');
      impact('tileSwap');

      // Check if any tile is now correct
      const tile = newPuzzle.tiles.find((t) => t.currentIndex === index);
      if (tile && tile.currentIndex === tile.correctIndex) {
        playSound('tileCorrect');
        impact('tileCorrect');
      }
    }

    if (isCompleted) {
      stopTimer();
      setStatus('completed');
      handleComplete(newPuzzle);
    }
  };

  const handlePeek = () => {
    if (peeksRemaining <= 0 || status !== 'playing') return;

    playSound('peek');
    impact('peek');

    const newPuzzle = puzzleEngine.current.usePeek(puzzle!);
    setPuzzle(newPuzzle);
    setPeekCount(newPuzzle.peekCount);
    setPeeksRemaining(newPuzzle.peeksRemaining);
    setStatus('peeking');

    peekTimeoutRef.current = window.setTimeout(() => {
      const endPeekPuzzle = puzzleEngine.current.endPeek(puzzle!);
      setPuzzle(endPeekPuzzle);
      setStatus('playing');
    }, 1000);
  };

  const handleComplete = async (completedPuzzle: PuzzleState) => {
    playSound('complete');
    impact('complete');

    const config = DIFFICULTY_CONFIG[difficulty];
    const result = await scoreManager.current.updateBestScore(
      difficulty,
      config.gridSize,
      elapsed,
    );

    setIsNewRecord(result.isNewRecord);
    setBestTime(result.bestScore?.elapsedMs || null);
    setShowCompleteModal(true);
  };

  const handleRestart = () => {
    playSound('button');
    impact('button');

    if (!processedImage) return;

    const config = DIFFICULTY_CONFIG[difficulty];
    const shuffled = puzzleEngine.current.shuffle(
      puzzle!,
      config.shuffleSwaps,
      config.minMisplaced,
    );

    setPuzzle(shuffled);
    setSwapCount(0);
    setPeekCount(0);
    setPeeksRemaining(config.peeksAllowed);
    setShowCompleteModal(false);
    setStatus('playing');
    resetTimer();
    startTimer();
  };

  const handleNewImage = () => {
    playSound('button');
    impact('button');

    if (previewTimeoutRef.current) clearTimeout(previewTimeoutRef.current);
    if (peekTimeoutRef.current) clearTimeout(peekTimeoutRef.current);

    setProcessedImage(null);
    setPuzzle(null);
    setShowCompleteModal(false);
    setStatus('idle');
    resetTimer();
    setSwapCount(0);
    setPeekCount(0);
    setPeeksRemaining(3);
  };

  const handleShuffle = () => {
    playSound('button');
    impact('button');

    if (!processedImage || !puzzle) return;

    const config = DIFFICULTY_CONFIG[difficulty];
    const shuffled = puzzleEngine.current.shuffle(
      puzzle,
      config.shuffleSwaps,
      config.minMisplaced,
    );

    setPuzzle(shuffled);
    setSwapCount(0);
    setPeekCount(0);
    setPeeksRemaining(config.peeksAllowed);
  };

  const handleShare = async () => {
    playSound('button');
    impact('button');

    if (!processedImage) return;

    try {
      const blob = await shareImageGenerator.current.generate({
        pixelatedImageUrl: processedImage,
        difficulty,
        elapsedTime: elapsed,
        isNewRecord,
      });

      const dataUrl = await ShareImageGenerator.toDataURL(blob);
      const text = `我用自己的照片完成了一张像素拼图：${difficulty === 'easy' ? '简单' : difficulty === 'normal' ? '普通' : '困难'}，用时 ${formatTime(elapsed)}。`;

      await adapter.current.shareImage({ imageDataUrl: dataUrl, text });
    } catch {
      // Share failed silently
    }
  };

  const handleCloseModal = () => {
    setShowCompleteModal(false);
  };

  return (
    <div className="min-h-screen bg-[#FFF7EC] font-sans">
      {status === 'idle' && (
        <StartScreen
          onSelectFromGallery={handleSelectFromGallery}
          onTakePhoto={handleTakePhoto}
        />
      )}

      {(status === 'loadingImage' || status === 'processingImage') && (
        <Loading message={status === 'loadingImage' ? '加载图片中...' : '处理图片中...'} />
      )}

      {status === 'configuring' && processedImage && (
        <ConfigScreen
          imageUrl={processedImage}
          difficulty={difficulty}
          onDifficultyChange={setDifficulty}
          onStart={handleStartGame}
          onCancel={handleNewImage}
        />
      )}

      {(status === 'previewing' || status === 'playing' || status === 'peeking' || status === 'completed') && (
        <div className="flex min-h-screen flex-col">
          <Header
            difficulty={difficulty}
            elapsedMs={elapsed}
            peeksRemaining={peeksRemaining}
          />

          <main className="flex-1 flex flex-col items-center justify-center p-4">
            {processedImage && puzzle && (
              <PuzzleBoard
                puzzle={puzzle}
                imageUrl={processedImage}
                onTileClick={handleTileClick}
                isPreviewing={status === 'previewing' || status === 'peeking'}
              />
            )}
          </main>

          <footer className="p-4">
            <Controls
              isPlaying={status === 'playing'}
              isCompleted={status === 'completed'}
              difficulty={difficulty}
              peeksRemaining={peeksRemaining}
              onShuffle={handleShuffle}
              onPeek={handlePeek}
              onShare={handleShare}
              onRestart={handleRestart}
              onNewImage={handleNewImage}
            />
          </footer>

          {showCompleteModal && processedImage && (
            <CompleteModal
              difficulty={difficulty}
              elapsedMs={elapsed}
              swapCount={swapCount}
              peekCount={peekCount}
              isNewRecord={isNewRecord}
              bestTime={bestTime}
              onShare={handleShare}
              onRestart={handleRestart}
              onNewImage={handleNewImage}
              onClose={handleCloseModal}
            />
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
          <p className="mb-4 text-[#242424]/70">{error}</p>
          <button
            onClick={handleNewImage}
            className="rounded-xl bg-[#35D6A6] px-6 py-3 font-semibold text-white shadow-lg transition active:scale-95"
          >
            返回
          </button>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}

export default App;
