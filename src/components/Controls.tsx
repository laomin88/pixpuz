import type { Difficulty } from '@/core/puzzle/types';

interface ControlsProps {
  isPlaying?: boolean;
  isCompleted?: boolean;
  difficulty?: Difficulty;
  peeksRemaining?: number;
  onShuffle?: () => void;
  onPeek?: () => void;
  onShare?: () => void;
  onRestart?: () => void;
  onNewImage?: () => void;
}

export function Controls({
  isPlaying = false,
  isCompleted = false,
  difficulty = 'easy',
  peeksRemaining = 3,
  onShuffle,
  onPeek,
  onShare,
  onRestart,
  onNewImage,
}: ControlsProps) {
  const getDifficultyLabel = (d: Difficulty) => {
    switch (d) {
      case 'easy':
        return '简单';
      case 'normal':
        return '普通';
      case 'hard':
        return '困难';
    }
  };

  if (isCompleted) {
    return (
      <div className="flex gap-3">
        <button
          onClick={onShare}
          className="flex-1 rounded-xl bg-[#35D6A6] px-4 py-3 font-semibold text-white shadow-lg transition active:scale-95"
        >
          分享结果
        </button>
        <button
          onClick={onRestart}
          className="flex-1 rounded-xl border-2 border-[#35D6A6] px-4 py-3 font-semibold text-[#35D6A6] transition active:scale-95"
        >
          再玩一次
        </button>
        <button
          onClick={onNewImage}
          className="rounded-xl border-2 border-[#242424]/20 px-4 py-3 font-semibold text-[#242424]/70 transition active:scale-95"
          aria-label="更换照片"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {isPlaying && (
        <>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#242424]/70">
              {getDifficultyLabel(difficulty)}
            </span>
            <button
              onClick={onShuffle}
              className="text-sm font-medium text-[#35D6A6] transition active:scale-95"
            >
              重新打乱
            </button>
          </div>

          <button
            onClick={onPeek}
            disabled={peeksRemaining <= 0}
            className={`
              flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold transition
              ${
                peeksRemaining > 0
                  ? 'bg-[#35D6A6] text-white shadow-lg active:scale-95'
                  : 'bg-[#242424]/10 text-[#242424]/30'
              }
            `}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            偷看 ({peeksRemaining})
          </button>
        </>
      )}

      {!isPlaying && onNewImage && (
        <button
          onClick={onNewImage}
          className="w-full rounded-xl border-2 border-[#242424]/20 px-6 py-3 font-semibold text-[#242424]/70 transition active:scale-95"
        >
          更换照片
        </button>
      )}
    </div>
  );
}
