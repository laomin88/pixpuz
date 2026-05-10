interface HeaderProps {
  difficulty?: 'easy' | 'normal' | 'hard';
  elapsedMs?: number;
  peeksRemaining?: number;
}

export function Header({ difficulty, elapsedMs = 0, peeksRemaining = 0 }: HeaderProps) {
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getDifficultyLabel = (d: 'easy' | 'normal' | 'hard') => {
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
    <header className="flex items-center justify-between px-4 py-3">
      <h1 className="text-xl font-bold text-[#242424]">PixPuz</h1>

      <div className="flex items-center gap-4">
        {difficulty && (
          <span className="text-sm font-medium text-[#242424]/70">
            {getDifficultyLabel(difficulty)}
          </span>
        )}
        <span className="text-lg font-mono font-medium text-[#242424]">
          {formatTime(elapsedMs)}
        </span>
        {peeksRemaining !== undefined && (
          <div className="flex items-center gap-1">
            <svg
              className="h-5 w-5 text-[#242424]/70"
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
            <span className="text-sm font-medium text-[#242424]/70">
              {peeksRemaining}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
