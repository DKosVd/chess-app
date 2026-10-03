import { FILES, RANKS, squareAt, type Square } from '@/lib/board-setup';




export interface BoardBox {
  left: number;
  top: number;
  
  width: number;
  height: number;
}


export function squareFromPoint(
  box: BoardBox,
  x: number,
  y: number,
  orientation: 'white' | 'black',
): Square | null {
  if (x < box.left || x >= box.left + box.width) return null;
  if (y < box.top || y >= box.top + box.height) return null;

  const cell = box.width / FILES.length;
  const fileOnScreen = Math.floor((x - box.left) / cell);
  const rankOnScreen = RANKS.length - 1 - Math.floor((y - box.top) / (box.height / RANKS.length));

  const file = orientation === 'white' ? fileOnScreen : FILES.length - 1 - fileOnScreen;
  const rank = orientation === 'white' ? rankOnScreen : RANKS.length - 1 - rankOnScreen;
  return squareAt(file, rank);
}
