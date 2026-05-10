import { useEffect, useRef } from 'react';
import type { PuzzleState } from '@/core/puzzle/types';
import { Tile } from './Tile';

interface PuzzleBoardProps {
  puzzle: PuzzleState;
  imageUrl: string;
  onTileClick: (index: number) => void;
  isPreviewing?: boolean;
}

export function PuzzleBoard({ puzzle, imageUrl, onTileClick, isPreviewing = false }: PuzzleBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);

  // Prevent scroll when touching the board on mobile
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };

    board.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      board.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  if (isPreviewing) {
    return (
      <div
        ref={boardRef}
        className="aspect-square w-full max-w-md rounded-2xl overflow-hidden border-4 border-[#35D6A6]/20 shadow-xl"
      >
        <img
          src={imageUrl}
          alt="完整像素图"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${puzzle.gridSize}, 1fr)`,
    gridTemplateRows: `repeat(${puzzle.gridSize}, 1fr)`,
    gap: '2px',
    padding: '8px',
  };

  // Sort tiles by currentIndex to render in correct grid positions
  const sortedTiles = [...puzzle.tiles].sort((a, b) => a.currentIndex - b.currentIndex);

  return (
    <div
      ref={boardRef}
      className="aspect-square w-full max-w-md rounded-2xl bg-[#242424]/5 shadow-xl"
      style={gridStyle}
    >
      {sortedTiles.map((tile) => (
        <Tile
          key={tile.id}
          tile={tile}
          imageUrl={imageUrl}
          isSelected={puzzle.selectedIndex === tile.currentIndex}
          isCorrect={tile.currentIndex === tile.correctIndex}
          gridSize={puzzle.gridSize}
          onClick={() => onTileClick(tile.currentIndex)}
        />
      ))}
    </div>
  );
}
