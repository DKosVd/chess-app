


export function positionsToMoves(positions: number): number {
  return Math.ceil(Math.max(0, positions - 1) / 2);
}
