import { describe, expect, it } from 'vitest';
import { moveRows } from './move-rows';
import { historyStepId, plyOfStepId, sequenceTokens } from './sequence-tokens';


const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';




function rowsText(sans: readonly string[], startFen = START_FEN): string[] {
  return moveRows(sequenceTokens(startFen, sans)).map((row) => {
    const moves = [row.white?.san, row.black?.san].filter(Boolean).join(' ');
    return `${row.number} ${moves}`.trim();
  });
}

describe('Токены линейной истории', () => {
  it('пары «белые/чёрные» с номерами от старта партии', () => {
    expect(rowsText(['e4', 'e5', 'Nf3'])).toEqual(['1. e4 e5', '2. Nf3']);
  });

  it('история с хода чёрных начинается как «1...»', () => {
    
    const blackFirst = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

    expect(rowsText(['Nc6', 'Nf3'], blackFirst)).toEqual(['1... Nc6', '2. Nf3']);
  });

  it('id шага обратимо связывает список с полуходом истории', () => {
    expect(historyStepId(3)).toBe('ply:3');
    expect(plyOfStepId('ply:3')).toBe(3);
  });

  it('пустая история — пустой список', () => {
    expect(sequenceTokens(START_FEN, [])).toEqual([]);
  });
});
