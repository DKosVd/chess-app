import { describe, expect, it } from 'vitest';
import { CUSTOM_DRILL_ITEM_ID, customDrillItem } from '@/features/drills/utils/custom-game';




const GAME = `[Event "Матч на первенство мира"]
[Site "Буэнос-Айрес"]
[Date "1927.09.16"]
[White "Алехин, Александр"]
[Black "Капабланка, Хосе Рауль"]
[Result "1-0"]
[ECO "C90"]
[Opening "Ruy Lopez"]
[WhiteElo "2600"]
[BlackElo "2550"]

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *`;

describe('Своя партия в «Ходе мастера»', () => {
  it('за белых окно с нуля: угадываем ходы белых', () => {
    const result = customDrillItem(GAME, 'w');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.item).toMatchObject({
      id: CUSTOM_DRILL_ITEM_ID,
      kind: 'GUESS',
      startPly: 0,
      colorToMove: 'w',
      
      rating: 2600,
      pgn: GAME,
    });
  });

  it('за чёрных окно начинается с их хода, а Elo берётся у чёрных', () => {
    const result = customDrillItem(GAME, 'b');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    
    expect(result.item.startPly).toBe(1);
    expect(result.item.colorToMove).toBe('b');
    expect(result.item.rating).toBe(2550);
  });

  it('мета партии доезжает из заголовков: игроки, турнир, дебют, дата', () => {
    const result = customDrillItem(GAME, 'w');
    if (!result.ok) throw new Error('Партия не разобралась');

    expect(result.item.game).toMatchObject({
      white: 'Алехин, Александр',
      black: 'Капабланка, Хосе Рауль',
      whiteElo: 2600,
      blackElo: 2550,
      event: 'Матч на первенство мира',
      site: 'Буэнос-Айрес',
      eco: 'C90',
      opening: 'Ruy Lopez',
      result: '1-0',
      playedOn: '1927.09.16',
    });
  });

  it('без заголовков партия всё равно играется: мета пустая, рейтинг неизвестен', () => {
    const result = customDrillItem('1. e4 e5 2. Nf3 Nc6', 'w');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.item.game).toEqual({});
    expect(result.item.rating).toBe(0);
  });

  it('пустой ввод, мусор и одна позиция — понятный отказ, а не пустой прогон', () => {
    expect(customDrillItem('', 'w')).toEqual({ ok: false, error: 'empty' });
    expect(customDrillItem('   \n  ', 'w')).toEqual({ ok: false, error: 'empty' });
    
    expect(customDrillItem('[FEN "8/8/8/8/8/8/8/K6k w - - 0 1"]', 'w')).toEqual({
      ok: false,
      error: 'noMoves',
    });
    
    expect(customDrillItem('1. e4 e5 2. Nf3 Nc6 3. Кф3', 'w').ok).toBe(false);
  });

  it('нет ходов у выбранной стороны — отказ: партия на один ход для чёрных пуста', () => {
    expect(customDrillItem('1. e4 *', 'b')).toEqual({ ok: false, error: 'noMoves' });
    
    expect(customDrillItem('1. e4 *', 'w').ok).toBe(true);
  });

  it('комментарии и вариации не мешают разбору: прогон идёт по главной линии', () => {
    const annotated = `1. e4 { захват центра } e5 2. Nf3 (2. Bc4 Nf6) Nc6 *`;
    const result = customDrillItem(annotated, 'w');

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.item.pgn).toBe(annotated);
  });
});
