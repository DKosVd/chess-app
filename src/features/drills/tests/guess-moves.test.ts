import { describe, expect, it } from 'vitest';
import { buildGuessLine, prefixOf } from '@/features/drills/utils/guess-moves';




const PGN = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';

describe('prefixOf: ходы партии до окна прогона', () => {
  it('окно не с начала — ходы до него уходят в префикс со своими сторонами', () => {
    
    const plies = buildGuessLine(PGN);

    
    const prefix = prefixOf(plies, 4);

    
    expect(prefix?.moves.map((move) => move.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(prefix?.moves.map((move) => move.color)).toEqual(['w', 'b', 'w', 'b']);
    expect(prefix?.moves.map((move) => move.uci)).toEqual(['e2e4', 'e7e5', 'g1f3', 'b8c6']);
    
    expect(prefix?.startFen).toBe(plies[0]?.fen);
  });

  it('окно с начала партии или партии нет — префикса нет', () => {
    expect(prefixOf(buildGuessLine(PGN), 0)).toBeUndefined();
    expect(prefixOf([], 8)).toBeUndefined();
  });
});
