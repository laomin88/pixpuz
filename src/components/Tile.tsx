import type { Tile } from '@/core/puzzle/types';

interface TileProps {
  tile: Tile;
  imageUrl: string;
  isSelected: boolean;
  isCorrect: boolean;
  gridSize: number;
  onClick: () => void;
}

export function Tile({ tile, imageUrl, isSelected, isCorrect, gridSize, onClick }: TileProps) {
  const row = Math.floor(tile.currentIndex / gridSize);
  const col = tile.currentIndex % gridSize;

  // Calculate background position
  // CSS background-position percentage formula: offset = (bgSize - containerSize) × percentage
  // When background-size: 300%, the base is 200%, so we need to use col/(gridSize-1)*100
  const correctCol = tile.correctIndex % gridSize;
  const correctRow = Math.floor(tile.correctIndex / gridSize);
  const bgX = gridSize > 1 ? (correctCol / (gridSize - 1)) * 100 : 0;
  const bgY = gridSize > 1 ? (correctRow / (gridSize - 1)) * 100 : 0;

  return (
    <button
      onClick={onClick}
      className={`
        relative aspect-square rounded-sm transition-all duration-150
        ${isSelected ? 'ring-4 ring-[#35D6A6] ring-offset-2 ring-offset-[#FFF7EC]' : ''}
        ${isCorrect ? 'brightness-110' : ''}
        ${!isCorrect ? 'opacity-90' : ''}
        hover:brightness-105 active:scale-95
      `}
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: `${gridSize * 100}%`,
        backgroundPosition: `${bgX}% ${bgY}%`,
      }}
      aria-label={`拼块 ${tile.id + 1}${isCorrect ? '，位置正确' : ''}`}
    >
      {isCorrect && (
        <div className="absolute inset-0 bg-[#35D6A6]/10" />
      )}
    </button>
  );
}
