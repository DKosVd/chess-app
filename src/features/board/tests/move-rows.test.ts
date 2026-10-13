import { describe, expect, it } from 'vitest';
import { moveListTokens } from '@/lib/move-tree';
import { parsePgn, treeFromPgnNodes } from '@/lib/pgn';
import { moveRows, type MoveRow } from '@/features/board/utils/move-rows';




function asText(rows: MoveRow[]): string[] {
  return rows.map((row) => {
    const moves = [row.white?.san, row.black?.san].filter(Boolean).join(' ');
    return `${row.open ? '(' : ''}${row.number} ${moves}${row.close ? ')' : ''}`.trim();
  });
}


function rowsOf(pgn: string): MoveRow[] {
  const parsed = parsePgn(pgn);
  if (!parsed.ok) throw new Error(`PGN не разобрался: ${parsed.error}`);
  return moveRows(moveListTokens(treeFromPgnNodes(parsed.value.startFen, parsed.value.nodes)));
}

describe('Строки списка ходов', () => {
  it('каждая пара — своя строка, номер один раз на ход', () => {
    expect(rowsOf('1. e4 e5 2. Nf3 Nc6')).toEqual([
      expect.objectContaining({
        number: '1.',
        white: expect.objectContaining({ san: 'e4' }),
        black: expect.objectContaining({ san: 'e5' }),
        depth: 0,
        open: false,
        close: false,
      }),
      expect.objectContaining({
        number: '2.',
        white: expect.objectContaining({ san: 'Nf3' }),
        black: expect.objectContaining({ san: 'Nc6' }),
        depth: 0,
      }),
    ]);
  });

  it('вариация — отдельная строка в скобках, с отступом, без отрыва от родителя', () => {
    const rows = rowsOf('1. e4 e5 2. Nf3 (2. Bc4 Nc6) Nc6');

    expect(asText(rows)).toEqual(['1. e4 e5', '2. Nf3', '(2. Bc4 Nc6)', '2... Nc6']);
    
    expect(rows.map((row) => row.depth)).toEqual([0, 0, 1, 0]);
    expect(rows.map((row) => row.open)).toEqual([false, false, true, false]);
    expect(rows.map((row) => row.close)).toEqual([false, false, true, false]);
  });

  it('вариация из нескольких ходов занимает несколько строк, скобки — по краям', () => {
    const rows = rowsOf('1. e4 (1. d4 d5 2. c4 e6) 1... e5');

    expect(asText(rows)).toEqual(['1. e4', '(1. d4 d5', '2. c4 e6)', '1... e5']);
  });

  it('линия с хода чёрных нумеруется с многоточием и не задваивает номер', () => {
    
    const rows = rowsOf(
      '[FEN "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]\n1... Nc6 2. Nf3',
    );

    expect(asText(rows)).toEqual(['1... Nc6', '2. Nf3']);
  });

  it('пустой список ходов — пустая раскладка', () => {
    expect(moveRows([])).toEqual([]);
  });

  it('комментарий PGN становится заметкой строки: текст шапки — перед первой', () => {
    
    const rows = rowsOf('{ разбор партии } 1. e4 { захват центра } e5');

    
    expect(rows).toHaveLength(1);
    expect(rows[0]?.notes.map((note) => [note.text, note.placement])).toEqual([
      ['разбор партии', 'before'],
      ['захват центра', 'after'],
    ]);
    
    expect(rows[0]?.notes[1]?.nodeId).toBe(rows[0]?.white?.nodeId);
    expect(rows[0]?.notes[1]?.move).toBe('1. e4');
  });

  it('заметка второй строки не уезжает в первую, а ходы без текста заметок не имеют', () => {
    
    const rows = rowsOf('1. e4 e5 2. Nf3 { развиваемся } Nc6');

    
    expect(rows[0]?.notes).toEqual([]);
    expect(rows[1]?.notes.map((note) => note.text)).toEqual(['развиваемся']);
  });

  it('заметка подписана своим ходом: у белого `1. Nf3`, у чёрного `1... Nc6`', () => {
    
    const rows = rowsOf('1. Nf3 { первый } Nc6 { второй }');

    
    
    expect(rows[0]?.notes.map((note) => note.move)).toEqual(['1. Nf3', '1... Nc6']);
  });

  it('текст перед первым ходом (шапка партии) подписан ходом, который открывает', () => {
    
    const rows = rowsOf('{ разбор партии } 1. e4 e5');

    
    expect(rows[0]?.notes.map((note) => [note.placement, note.move])).toEqual([
      ['before', '1. e4'],
    ]);
  });
});
