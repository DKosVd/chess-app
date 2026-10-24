import { describe, expect, it } from 'vitest';
import { positionsToMoves } from '@/features/game-review/utils/position-count';


describe('positionsToMoves', () => {
  it.each([
    
    [1, 0],
    
    [2, 1],
    [3, 1],
    [4, 2],
    
    [41, 20],
  ])('%i позиций — %i ходов', (positions, moves) => {
    expect(positionsToMoves(positions)).toBe(moves);
  });

  it('ноль и отрицательное не дают отрицательных ходов', () => {
    expect(positionsToMoves(0)).toBe(0);
    expect(positionsToMoves(-3)).toBe(0);
  });
});
