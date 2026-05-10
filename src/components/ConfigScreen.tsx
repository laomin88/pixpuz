import type { Difficulty } from '@/core/puzzle/types';
import { DifficultyPicker } from './DifficultyPicker';

interface ConfigScreenProps {
  imageUrl: string;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onStart: () => void;
  onCancel: () => void;
}

export function ConfigScreen({
  imageUrl,
  difficulty,
  onDifficultyChange,
  onStart,
  onCancel,
}: ConfigScreenProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="aspect-square w-full overflow-hidden rounded-2xl shadow-xl">
          <img
            src={imageUrl}
            alt="像素化预览"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex justify-center">
          <DifficultyPicker value={difficulty} onChange={onDifficultyChange} />
        </div>

        <button
          onClick={onStart}
          className="w-full rounded-xl bg-[#35D6A6] px-6 py-3 text-lg font-semibold text-white shadow-lg transition active:scale-95"
        >
          开始游戏
        </button>

        <button
          onClick={onCancel}
          className="w-full text-center text-sm text-[#242424]/50 transition hover:text-[#242424]/70"
        >
          取消
        </button>
      </div>
    </div>
  );
}
