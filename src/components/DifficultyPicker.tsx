import type { Difficulty } from '@/core/puzzle/types';

interface DifficultyPickerProps {
  value: Difficulty;
  onChange: (value: Difficulty) => void;
}

const DIFFICULTIES: { value: Difficulty; label: string; sublabel: string }[] = [
  { value: 'easy', label: '简单', sublabel: '3×3' },
  { value: 'normal', label: '普通', sublabel: '4×4' },
  { value: 'hard', label: '困难', sublabel: '5×5' },
];

export function DifficultyPicker({ value, onChange }: DifficultyPickerProps) {
  return (
    <div className="inline-flex rounded-xl bg-[#242424]/5 p-1">
      {DIFFICULTIES.map((diff) => (
        <button
          key={diff.value}
          onClick={() => onChange(diff.value)}
          className={`
            relative flex flex-col items-center rounded-lg px-6 py-3 transition-all
            ${
              value === diff.value
                ? 'bg-white shadow-md'
                : 'hover:bg-white/50'
            }
          `}
        >
          <span className="font-medium text-[#242424]">{diff.label}</span>
          <span className="text-xs text-[#242424]/50">{diff.sublabel}</span>
          {value === diff.value && (
            <span className="absolute bottom-1 h-1 w-8 rounded-full bg-[#35D6A6]" />
          )}
        </button>
      ))}
    </div>
  );
}
