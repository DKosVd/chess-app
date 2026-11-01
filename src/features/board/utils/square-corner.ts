import type { CSSProperties } from 'react';


function cellOf(
  square: string,
  orientation: 'white' | 'black',
): { column: number; row: number } | null {
  
  
  if (square.length !== 2) return null;
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = Number(square[1]);
  if (!Number.isInteger(file) || file < 0 || file > 7 || !(rank >= 1 && rank <= 8)) {
    return null;
  }
  
  const column = orientation === 'white' ? file : 7 - file;
  
  const row = orientation === 'white' ? 8 - rank : rank - 1;
  return { column, row };
}


export function squareCornerStyle(
  square: string,
  orientation: 'white' | 'black',
): CSSProperties | null {
  const cell = cellOf(square, orientation);
  if (!cell) return null;
  return {
    left: `${((cell.column + 1) / 8) * 100}%`,
    top: `${(cell.row / 8) * 100}%`,
  };
}


export function squareBadgeStyle(
  square: string,
  orientation: 'white' | 'black',
): CSSProperties | null {
  const cell = cellOf(square, orientation);
  if (!cell) return null;
  const x = cell.column === 7 ? '-100%' : '-50%';
  const y = cell.row === 0 ? '0%' : '-50%';
  return {
    left: `${((cell.column + 1) / 8) * 100}%`,
    top: `${(cell.row / 8) * 100}%`,
    transform: `translate(${x}, ${y})`,
  };
}
