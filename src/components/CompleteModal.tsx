import { formatTime } from '@/core/timer/timer';
import type { Difficulty } from '@/core/puzzle/types';

interface CompleteModalProps {
  difficulty: Difficulty;
  elapsedMs: number;
  swapCount: number;
  peekCount: number;
  isNewRecord: boolean;
  bestTime: number | null;
  onShare: () => void;
  onRestart: () => void;
  onNewImage: () => void;
  onClose: () => void;
}

export function CompleteModal({
  difficulty,
  elapsedMs,
  swapCount,
  peekCount,
  isNewRecord,
  bestTime,
  onShare,
  onRestart,
  onNewImage,
  onClose,
}: CompleteModalProps) {
  const getDifficultyLabel = (d: Difficulty) => {
    switch (d) {
      case 'easy':
        return '简单 3×3';
      case 'normal':
        return '普通 4×4';
      case 'hard':
        return '困难 5×5';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="mb-2 text-2xl font-bold text-center text-[#242424]">
          🎉 完成拼图！
        </h2>

        <div className="mb-4 text-center">
          <p className="text-sm text-[#242424]/70">{getDifficultyLabel(difficulty)}</p>
          <p className="mt-2 text-3xl font-mono font-bold text-[#35D6A6]">
            {formatTime(elapsedMs)}
          </p>
          {isNewRecord && (
            <p className="mt-1 text-sm font-medium text-[#FF6B5A]">✨ 新纪录！</p>
          )}
          {!isNewRecord && bestTime && (
            <p className="mt-1 text-xs text-[#242424]/50">
              最佳成绩: {formatTime(bestTime)}
            </p>
          )}
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 rounded-xl bg-[#242424]/5 p-4">
          <div className="text-center">
            <p className="text-xs text-[#242424]/50">交换次数</p>
            <p className="text-lg font-semibold text-[#242424]">{swapCount}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-[#242424]/50">偷看次数</p>
            <p className="text-lg font-semibold text-[#242424]">{peekCount}</p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onShare}
            className="w-full rounded-xl bg-[#35D6A6] px-6 py-3 font-semibold text-white shadow-lg transition active:scale-95"
          >
            分享结果
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onRestart}
              className="rounded-xl border-2 border-[#35D6A6] px-4 py-3 font-semibold text-[#35D6A6] transition active:scale-95"
            >
              再玩一次
            </button>
            <button
              onClick={onNewImage}
              className="rounded-xl border-2 border-[#242424]/20 px-4 py-3 font-semibold text-[#242424]/70 transition active:scale-95"
            >
              更换照片
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-4 w-full text-center text-sm text-[#242424]/40 hover:text-[#242424]/60"
        >
          关闭
        </button>
      </div>
    </div>
  );
}
