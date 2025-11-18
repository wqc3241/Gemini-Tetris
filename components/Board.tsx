import React from 'react';
import { Board as BoardType, TetrominoType } from '../types';
import { TETROMINOS } from '../constants';

interface CellProps {
  type: TetrominoType;
}

const Cell: React.FC<CellProps> = React.memo(({ type }) => {
  const color = TETROMINOS[type] ? TETROMINOS[type].color : '0,0,0';
  const isFilled = type !== 0;

  return (
    <div
      className={`w-full h-full aspect-square border-b border-r border-white/5
        ${isFilled ? 'shadow-[inset_0_0_8px_rgba(0,0,0,0.25)]' : ''}
      `}
      style={{
        backgroundColor: `rgba(${color}, ${isFilled ? 0.8 : 0})`,
        borderLeftColor: isFilled ? `rgba(${color}, 0.3)` : 'transparent',
        borderTopColor: isFilled ? `rgba(${color}, 0.3)` : 'transparent',
      }}
    />
  );
});

interface BoardProps {
  stage: BoardType;
}

export const Board: React.FC<BoardProps> = ({ stage }) => {
  return (
    <div className="grid grid-rows-[repeat(20,minmax(0,1fr))] grid-cols-[repeat(10,minmax(0,1fr))] gap-[1px] bg-slate-900/80 border-2 border-slate-700 rounded-lg overflow-hidden shadow-2xl h-full w-full max-w-[80vh]">
      {stage.map((row, y) =>
        row.map((cell, x) => <Cell key={`${y}-${x}`} type={cell[0]} />)
      )}
    </div>
  );
};
