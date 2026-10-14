import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { compressLine } from '@/lib/share-link';
import {
  importReviewGame,
  importReviewParam,
  pgnSnippet,
} from '@/features/game-review/utils/review-game';



const GAME = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';

describe('Импорт партии', () => {
  it('берёт главную линию и хранит позиции до/после хода', () => {
    
    const result = importReviewGame(GAME);

    
    expect(result.error).toBeNull();
    expect(result.game?.startFen).toBe(DEFAULT_POSITION);
    expect(result.game?.plies.map((ply) => ply.san)).toEqual([
      'e4',
      'e5',
      'Nf3',
      'Nc6',
      'Bb5',
      'a6',
    ]);
    expect(result.game?.plies[0].before).toBe(DEFAULT_POSITION);
    expect(result.game?.plies[0].after).not.toBe(DEFAULT_POSITION);
  });

  it('строит линейное дерево: каждый полуход — узел, следующий — его ребёнок', () => {
    
    const game = importReviewGame(GAME).game;

    
    const first = game?.tree.rootChildren[0];
    expect(first?.id).toBe('p1');
    expect(first?.uciMove).toBe('e2e4');
    expect(first?.children?.[0].id).toBe('p2');
    expect(game?.tree.rootChildren).toHaveLength(1);
  });

  it('отбрасывает вариации PGN: в модель идёт только сыгранная партия', () => {
    
    const withVariation = '1. e4 (1. d4 d5) 1... e5 2. Nf3';

    
    const game = importReviewGame(withVariation).game;

    
    expect(game?.plies.map((ply) => ply.san)).toEqual(['e4', 'e5', 'Nf3']);
    expect(game?.tree.rootChildren[0].children?.[0].children).toHaveLength(1);
  });

  it('читает стартовую позицию из заголовка [FEN]', () => {
    
    const pgn = '[FEN "8/8/8/8/8/8/8/4K2k w - - 0 1"]\n1. Kd2 Kg1';

    
    const game = importReviewGame(pgn).game;

    
    expect(game?.startFen).toBe('8/8/8/8/8/8/8/4K2k w - - 0 1');
    expect(game?.plies.map((ply) => ply.san)).toEqual(['Kd2', 'Kg1']);
  });

  it('ключ партии отличает одну партию от другой', () => {
    
    const first = importReviewGame(GAME).game;
    const second = importReviewGame('1. d4 d5').game;

    
    expect(first?.key).not.toBe(second?.key);
    expect(importReviewGame(GAME).game?.key).toBe(first?.key);
  });

  it('отвечает причиной отказа: пусто, мусор, битый FEN, нелегальный ход', () => {
    
    expect(importReviewGame('   ').error).toBe('empty');
    expect(importReviewGame('[FEN "чепуха"]\n1. e4').error).toBe('invalidFen');
    expect(importReviewGame('1. e4 e5 2. e4').error).toBe('illegalMove');
    
    expect(importReviewGame('это не партия').game).toBeNull();
  });

  it('на партии без ходов отвечает «пусто», а не пустой моделью', () => {
    
    const pgn = '[Event "Ничья"]\n1/2-1/2';

    
    const result = importReviewGame(pgn);

    
    expect(result.game).toBeNull();
    expect(result.error).toBe('empty');
  });

  it('на пустой записи возвращает текст поля как есть', () => {
    
    const result = importReviewGame('');

    
    expect(result.text).toBe('');
    expect(result.game).toBeNull();
  });

  it('запоминает заголовки и признаки текста: партии и вариации', () => {
    
    const pgn = [
      '[White "Лайт Игрок"]',
      '[Black "Сильный Игрок"]',
      '[Result "1-0"]',
      '',
      '1. e4 e5 2. Nf3 (2. Bc4 Nf6) 2... Nc6 1-0',
    ].join('\n');

    
    const game = importReviewGame(pgn).game;

    
    expect(game?.headers.White).toBe('Лайт Игрок');
    expect(game?.headers.Result).toBe('1-0');
    expect(game?.games).toBe(1);
    expect(game?.hasVariations).toBe(true);
  });

  it('в мульти-партийном тексте берёт первую партию', () => {
    
    const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';

    
    const game = importReviewGame(multi).game;

    
    expect(game?.games).toBe(2);
    expect(game?.hasVariations).toBe(false);
    expect(game?.plies.map((ply) => ply.san)).toEqual(['e4', 'e5', 'Nf3']);
  });
});

describe('Начало записи (опознание партии без заголовков)', () => {
  it('берёт ходы без заголовков и собирает их в одну строку', () => {
    
    const pgn = '[Event "?"]\n\n1. e4   e5\n2. Nf3 Nc6';

    
    expect(pgnSnippet(pgn)).toBe('1. e4 e5 2. Nf3 Nc6');
  });

  it('обрезает длинную запись по границе слова, а не по букве в ходе', () => {
    
    const snippet = pgnSnippet('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6', 17);

    
    expect(snippet).toBe('1. e4 e5 2. Nf3 …');
  });

  it('в тексте без хода нет и подписи', () => {
    expect(pgnSnippet('[White "Лайт Игрок"]\n[Result "1-0"]')).toBeNull();
    expect(pgnSnippet('   ')).toBeNull();
  });

  it('в отрывке нет пробела — режем по лимиту, а не теряем текст', () => {
    

    
    expect(pgnSnippet('abcdefghij', 4)).toBe('abcd …');
  });
});

describe('Импорт из ссылки ?pgn=', () => {
  it('без параметра ничего не импортирует', () => {
    expect(importReviewParam(null)).toBeNull();
    expect(importReviewParam('')).toBeNull();
  });

  it('распаковывает сжатый PGN из ссылки', () => {
    
    const result = importReviewParam(compressLine(GAME));

    
    expect(result?.game?.plies.map((ply) => ply.san)).toEqual([
      'e4',
      'e5',
      'Nf3',
      'Nc6',
      'Bb5',
      'a6',
    ]);
    expect(result?.text).toBe(GAME);
    expect(result?.error).toBeNull();
  });

  it('принимает сырой PGN (старые ссылки и ручной ввод)', () => {
    
    const result = importReviewParam(GAME);

    
    expect(result?.game).not.toBeNull();
  });

  it('на мусоре в ссылке отвечает отказом, а не падением', () => {
    
    const result = importReviewParam('совсем не pgn');

    
    expect(result?.game).toBeNull();
    expect(result?.error).not.toBeNull();
  });

  it('на сжатой ссылке с нелегальной партией показывает причину разбора', () => {
    
    const result = importReviewParam(compressLine('1. e4 e5 2. e4'));

    
    expect(result?.game).toBeNull();
    expect(result?.error).toBe('illegalMove');
  });
});
