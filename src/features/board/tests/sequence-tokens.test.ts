import { describe, expect, it } from 'vitest';
import type { MoveListToken } from '@/lib/move-tree';
import { moveRows } from '@/features/board/utils/move-rows';
import { historyStepId, plyOfStepId, sequenceTokens } from '@/features/board/utils/sequence-tokens';


const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const AFTER_D4 = 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1';




function movesOf(sans: readonly string[]): { san: string }[] {
  return sans.map((san) => ({ san }));
}


function rowsText(sans: readonly string[], startFen = START_FEN): string[] {
  return moveRows(sequenceTokens(startFen, movesOf(sans))).map((row) => {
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

  it('комментарий линии встаёт заметкой рядом со своим ходом', () => {
    
    const tokens = sequenceTokens(START_FEN, movesOf(['e4', 'e5']), [
      { comment: 'захват центра' },
      { beforeComment: 'симметрия', comment: 'и равенство' },
    ]);
    const notes = tokens.filter((token) => token.kind === 'comment');

    
    expect(notes.map((note) => [note.text, note.placement])).toEqual([
      ['захват центра', 'after'],
      ['симметрия', 'before'],
      ['и равенство', 'after'],
    ]);
    
    const firstMove = tokens.findIndex((token) => token.kind === 'move');
    expect(tokens[firstMove]?.kind).toBe('move');
    expect(tokens[firstMove + 1]?.kind).toBe('comment');
    expect(notes[0]?.nodeId).toBe(historyStepId(1));
    expect(notes[1]?.nodeId).toBe(historyStepId(2));
  });

  it('без заметок список остаётся прежним: комментарии не выдумываются', () => {
    expect(
      sequenceTokens(START_FEN, movesOf(['e4'])).some((token) => token.kind === 'comment'),
    ).toBe(false);
  });

  it('числовая оценка записи доезжает до хода и печатается числом', () => {
    
    
    const tokens = sequenceTokens(START_FEN, movesOf(['e4', 'e5']), [
      { evalCp: 24, glyph: '!' },
      { evalCp: -40 },
    ]);

    
    
    const moves = tokens.filter((token) => token.kind === 'move');
    expect(moves.map((move) => move.evalCp ?? null)).toEqual([24, -40]);
    expect(moves[0]?.glyph).toBe('!');
  });

  it('вариации хода идут сразу за ним, а после ветки номер печатается снова', () => {
    
    const variations: MoveListToken[] = [
      { kind: 'open' },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'v:1', san: 'd4', ply: 1, depth: 1, fen: AFTER_D4 },
      { kind: 'close' },
    ];

    
    const tokens = sequenceTokens(START_FEN, movesOf(['e4', 'e5']), [{ variations }, undefined]);

    
    expect(tokens.map((token) => token.kind)).toEqual([
      'number',
      'move',
      'open',
      'number',
      'move',
      'close',
      'number',
      'move',
    ]);
    expect(
      moveRows(tokens).map(
        (row) => `${row.number}${[row.white?.san, row.black?.san].filter(Boolean).join(' ')}`,
      ),
    ).toEqual(['1.e4', '1.d4', '1...e5']);
  });

  it('клетки хода едут в токен: полная запись печатает ход с клеткой отправления', () => {
    
    const tokens = sequenceTokens(START_FEN, [{ san: 'e4', uci: 'e2e4' }, { san: 'e5' }]);
    const moves = tokens.filter((token) => token.kind === 'move');

    
    expect(moves[0]?.uci).toBe('e2e4');
    expect(moves[1]?.uci).toBeUndefined();
  });

  it('id шага обратимо связывает список с полуходом истории', () => {
    expect(historyStepId(3)).toBe('ply:3');
    expect(plyOfStepId('ply:3')).toBe(3);
  });

  it('пустая история — пустой список', () => {
    expect(sequenceTokens(START_FEN, [])).toEqual([]);
  });
});
