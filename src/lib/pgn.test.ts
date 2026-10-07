import { Chess, DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { MATE_SCORE_CP } from './format-eval';
import {
  ROOT_NODE_ID,
  appendMove,
  createMoveTree,
  moveListTokens,
  type MoveTree,
} from './move-tree';
import {
  MAX_VARIATION_DEPTH,
  parsePgn,
  pgnFromSans,
  splitPgnGames,
  stripPgnAnnotations,
  treeFromPgnNodes,
  treeToPgn,
  variationTokens,
  type PgnMove,
} from './pgn';




function parsed(pgn: string) {
  const result = parsePgn(pgn);
  expect(result.ok, result.ok ? '' : `разбор не удался: ${result.error}`).toBe(true);
  if (!result.ok) throw new Error('разбор не удался');
  return result.value;
}


function sansOf(nodes: readonly PgnMove[]): string {
  return nodes.map((move) => move.san).join(' ');
}


function structure(nodes: readonly PgnMove[]): unknown {
  return nodes.map((move) => [move.san, move.variations.map((line) => structure(line))]);
}


function treeOfLine(startFen: string, sans: readonly string[]): MoveTree {
  const chess = new Chess(startFen);
  let tree = createMoveTree(chess.fen());
  let parentId = ROOT_NODE_ID;
  for (const san of sans) {
    const before = chess.fen();
    const move = chess.move(san);
    const added = appendMove(tree, parentId, {
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      before,
      after: chess.fen(),
    });
    if (!added) throw new Error(`не удалось добавить ход ${san}`);
    tree = added.tree;
    parentId = added.nodeId;
  }
  return tree;
}

describe('PGN: разбор', () => {
  it('простая партия: стартовая позиция, пять полуходов, одна партия', () => {
    
    const pgn = parsed('1. e4 e5 2. Nf3 Nc6 3. Bb5');

    
    expect(pgn.startFen).toBe(DEFAULT_POSITION);
    expect(pgn.nodes).toHaveLength(5);
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3 Nc6 Bb5');
    expect(pgn.hasVariations).toBe(false);
    expect(pgn.games).toBe(1);
  });

  it('аннотации оценки и времени не мешают разбору', () => {
    
    const pgn = parsed('1. e4 { [%eval 0.24] [%clk 1:30:54] } e5 $1 2. Nf3 Nc6 ; примечание');

    
    expect(pgn.nodes).toHaveLength(4);
  });

  it('вариации: главная линия целиком, ветка привязана к своему ходу', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6');

    
    expect(pgn.hasVariations).toBe(true);
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3 Nc6');
    expect(pgn.droppedVariations).toBe(0);
    expect(pgn.nodes).toHaveLength(4);
    const variations = pgn.nodes[1]?.variations ?? [];
    expect(variations).toHaveLength(1);
    expect(variations[0]?.map((move) => move.san).join(' ')).toBe('c5 Nf3');

    
    const tree = treeFromPgnNodes(pgn.startFen, pgn.nodes);
    const e4 = tree.nodes.get(ROOT_NODE_ID)?.children[0];
    const siblings = e4 ? (tree.nodes.get(e4)?.children ?? []) : [];
    expect(siblings.map((id) => tree.nodes.get(id)?.san)).toEqual(['e5', 'c5']);
  });

  it('вложенные вариации и вариация с хода чёрных внутри главной линии', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 2. Nf3 (2. Nc3 Nc6)) 2. Nf3');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    const branch = pgn.nodes[1]?.variations[0] ?? [];
    expect(branch.map((move) => move.san).join(' ')).toBe('c5 Nf3');
    const inner = branch[1]?.variations[0] ?? [];
    expect(inner.map((move) => move.san).join(' ')).toBe('Nc3 Nc6');
  });

  it('аннотации и приклеенные номера внутри вариаций не мешают разбору', () => {
    
    const pgn = parsed('1. e4 { [%clk 0:03:00] } e5 (1...c5 2.Nf3 { [%eval -0.2] } Nc6 $2) 2. Nf3');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    expect(pgn.nodes[1]?.variations[0]?.map((move) => move.san).join(' ')).toBe('c5 Nf3 Nc6');
  });

  it('нелегальный ход в вариации: ветку отбрасываем, партию не роняем', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 2. Nf3 Nf3) 2. Nf3 Nc6');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3 Nc6');
    expect(pgn.droppedVariations).toBe(1);
    expect(pgn.nodes[1]?.variations).toHaveLength(0);
  });

  it('после нелегального хода в вариации добираем скобки до закрывающей', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 2. Nf3 Nf3 Nc6) 2. Nf3');

    
    expect(pgn.droppedVariations).toBe(1);
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    expect(pgn.nodes[1]?.variations).toHaveLength(0);
  });

  it('вариация до первого хода привязывать не к чему — пропускаем', () => {
    
    const pgn = parsed('(1. d4) 1. e4 e5');

    
    expect(pgn.droppedVariations).toBe(1);
    expect(sansOf(pgn.nodes)).toBe('e4 e5');
  });

  it('мульти-партийный файл: партии считаются, грузится первая', () => {
    
    const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';

    
    const pgn = parsed(multi);

    
    expect(pgn.games).toBe(2);
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    expect(splitPgnGames(multi)).toHaveLength(2);
  });

  it('партия из позиции: старт берётся из заголовка [FEN]', () => {
    
    const pgn = parsed('[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]\n[SetUp "1"]\n\n17. Rh8+ Kf7');

    
    expect(pgn.startFen).toBe('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
    expect(sansOf(pgn.nodes)).toBe('Rh8+ Kf7');
  });

  it('результат партии заканчивает текст, а не считается ходом', () => {
    
    const result = parsed('1. e4 e5 1-0');

    
    expect(sansOf(result.nodes)).toBe('e4 e5');
    expect(sansOf(parsed('1. e4 *').nodes)).toBe('e4');
  });

  it.each([
    ['пустой текст', '   ', 'empty'],
    ['нелегальный ход в главной линии', '1. e4 e5 2. Nf3 Nf6 3. Nf3', 'illegalMove'],
  ])('сообщает об ошибке разбора: %s', (_label, text, error) => {
    
    const result = parsePgn(text);

    
    expect(result.ok).toBe(false);
    expect(result.ok ? null : result.error).toBe(error);
  });

  it('битый FEN в заголовке отклоняется кодом, а не исключением', () => {
    
    expect(parsePgn('[FEN "не fen"]\n\n1. e4')).toEqual({ ok: false, error: 'invalidFen' });
  });

  it('нулевой ход `--` не превращается в ход линии', () => {
    
    
    
    expect(parsePgn('1. e4 --')).toEqual({ ok: false, error: 'illegalMove' });
  });

  it('нулевой ход внутри вариации отбрасывает только ветку', () => {
    
    const pgn = parsed('1. e4 e5 (1... --) 2. Nf3');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    expect(pgn.droppedVariations).toBe(1);
  });

  it('патологическая вложенность вариаций — чистый отказ, а не переполнение стека', () => {
    
    const nested = `1. e4 ${'('.repeat(MAX_VARIATION_DEPTH + 2)}1... c5${')'.repeat(
      MAX_VARIATION_DEPTH + 2,
    )}`;

    
    expect(parsePgn(nested)).toEqual({ ok: false, error: 'invalid' });
  });
});

describe('PGN: токены вариации для списка ходов', () => {
  
  const PGN = '1. e4 (1. d4 {ферзевая} d5 (1... Nf6)) e5';

  
  const fens = (() => {
    const chess = new Chess();
    chess.move('d4');
    const afterD4 = chess.fen();
    chess.move('d5');
    const afterD5 = chess.fen();
    const sub = new Chess(afterD4);
    sub.move('Nf6');
    return { afterD4, afterD5, afterNf6: sub.fen() };
  })();
  const afterD4 = fens.afterD4;
  const afterD4D5 = fens.afterD5;
  const afterD4Nf6 = fens.afterNf6;

  it('ветка идёт в скобках, со своими номерами, ходами и текстом', () => {
    
    const tokens = variationTokens(parsed(PGN).nodes[0]!.variations, 'v1');

    
    expect(tokens).toEqual([
      { kind: 'open' },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'v1:1', san: 'd4', ply: 1, depth: 1, fen: afterD4, uci: 'd2d4' },
      { kind: 'comment', nodeId: 'v1:1', text: 'ферзевая', placement: 'after', depth: 1 },
      
      { kind: 'move', nodeId: 'v1:2', san: 'd5', ply: 2, depth: 1, fen: afterD4D5, uci: 'd7d5' },
      { kind: 'open' },
      { kind: 'number', text: '1...' },
      { kind: 'move', nodeId: 'v1:3', san: 'Nf6', ply: 2, depth: 2, fen: afterD4Nf6, uci: 'g8f6' },
      { kind: 'close' },
      { kind: 'close' },
    ]);
  });

  it('текст «до хода» ветки стоит перед номером', () => {
    
    const tokens = variationTokens(
      parsed('1. e4 ({конечно, не} 1. d4 d5) e5').nodes[0]!.variations,
      'v1',
    );

    
    expect(tokens).toEqual([
      { kind: 'open' },
      { kind: 'comment', nodeId: 'v1:1', text: 'конечно, не', placement: 'before', depth: 1 },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'v1:1', san: 'd4', ply: 1, depth: 1, fen: afterD4, uci: 'd2d4' },
      { kind: 'move', nodeId: 'v1:2', san: 'd5', ply: 2, depth: 1, fen: afterD4D5, uci: 'd7d5' },
      { kind: 'close' },
    ]);
  });

  it('FEN без счётчика ходов: номер считаем первым, а не `NaN`', () => {
    
    const move: PgnMove = {
      san: 'e4',
      uci: 'e2e4',
      before: '8/8/8/8/8/8/8/8 w - -',
      after: '8/8/8/8/8/8/8/8 b - -',
      variations: [],
    };

    
    const tokens = variationTokens([[move]], 'v1');

    
    expect(tokens).toContainEqual({ kind: 'number', text: '1.' });
  });

  it('нет вариаций — пустой список: пустых скобок список не рисует', () => {
    expect(variationTokens([], 'v1')).toEqual([]);
  });
});

describe('PGN: экранированный текст', () => {
  
  const ESCAPED =
    '[Event \\"Выбор хода. Уровень 2\\"]\\n[White \\"MAKE A CHOICE 2\\"]\\n' +
    '[Result \\"0-1\\"]\\n[SetUp \\"1\\"]\\n' +
    '[FEN \\"8/5R2/6p1/3Bkn1p/7P/4P1r1/5K2/8 b - - 0 70\\"]\\n\\n' +
    '70... Rxe3 $1 {. Правильный подход.} ({Конечно, не} 70... Kxd5 $2 71. Rxf5+ gxf5 72. Kxg3 Ke4 73. Kf2 $10) ' +
    '71. Rxf5+ $6 {. Проигрывает форсированно.} (71. Bc6 Rd3 72. Ra7 Nxh4 $19) 71... gxf5 72. Kxe3 Kxd5 0-1';

  it('кавычки `\\"` и литеральные `\\n` не мешают разбору', () => {
    
    const pgn = parsed(ESCAPED);

    
    expect(pgn.headers.Event).toBe('Выбор хода. Уровень 2');
    expect(pgn.startFen).not.toBe(DEFAULT_POSITION);
    expect(sansOf(pgn.nodes)).toBe('Rxe3 Rxf5+ gxf5 Kxe3 Kxd5');
  });

  it('комментарии и вариации экранированного текста читаются как обычные', () => {
    
    const pgn = parsed(ESCAPED);

    
    expect(pgn.nodes[0]?.comment).toBe('. Правильный подход.');
    const variation = pgn.nodes[0]?.variations[0] ?? [];
    expect(variation.map((move) => move.san)).toEqual([
      'Kxd5',
      'Rxf5+',
      'gxf5',
      'Kxg3',
      'Ke4',
      'Kf2',
    ]);
    expect(variation[0]?.beforeComment).toBe('Конечно, не');
  });
});

describe('PGN: комментарии', () => {
  it('текст после хода едет в ход, служебные `[%…]` вычищаются', () => {
    
    const pgn = parsed('1. e4 { [%eval 0.24] [%clk 1:30:54] захват центра } e5 { симметрия }');

    
    expect(pgn.nodes[0]?.comment).toBe('захват центра');
    expect(pgn.nodes[1]?.comment).toBe('симметрия');
  });

  it('многострочный текст и строчный комментарий не теряют партию', () => {
    
    const pgn = parsed('1. e4 e5 ; короткая строчка\n2. Nf3 {идея:\nразвиваемся} Nc6');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3 Nc6');
    expect(pgn.nodes[1]?.comment).toBe('короткая строчка');
    expect(pgn.nodes[2]?.comment).toBe('идея: развиваемся');
  });

  it('два комментария к одному ходу склеиваются в один текст', () => {
    
    const pgn = parsed('1. e4 { захват центра } { и контроль поля d5 }');

    
    expect(pgn.nodes[0]?.comment).toBe('захват центра и контроль поля d5');
  });

  it('результат внутри вариации заканчивает ветку, а не всю партию', () => {
    
    const pgn = parsed('1. e4 (1. d4 d5 1-0) e5 2. Nf3');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    expect(pgn.nodes[0]?.variations[0]?.map((move) => move.san)).toEqual(['d4', 'd5']);
  });

  it('комментарий внутри битой ветки партию не ломает', () => {
    
    const pgn = parsed('1. e4 e5 (1... Ke7 { текст про битую ветку }) 2. Nf3');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5 Nf3');
    expect(pgn.droppedVariations).toBe(1);
    expect(pgn.nodes[1]?.variations).toEqual([]);
  });

  it('комментарий к стартовой позиции стоит перед первым ходом', () => {
    
    const pgn = parsed('{ разбор партии } 1. e4 e5');

    
    expect(pgn.nodes[0]?.beforeComment).toBe('разбор партии');
    expect(pgn.nodes[0]?.comment).toBeUndefined();
  });

  it('комментарий доезжает до дерева и до списка ходов', () => {
    
    const pgn = parsed('1. e4 { захват центра } e5');
    const tokens = moveListTokens(treeFromPgnNodes(pgn.startFen, pgn.nodes));
    const comments = tokens.filter((token) => token.kind === 'comment');

    
    expect(comments.map((token) => [token.text, token.placement])).toEqual([
      ['захват центра', 'after'],
    ]);
    expect(tokens.findIndex((token) => token.kind === 'comment')).toBeGreaterThan(
      tokens.findIndex((token) => token.kind === 'move'),
    );
  });

  it('сборка PGN не теряет текст: импорт и экспорт сходятся', () => {
    
    const pgn = parsed('1. e4 {захват центра} e5');
    const text = treeToPgn(treeFromPgnNodes(pgn.startFen, pgn.nodes));

    
    expect(text).toContain('{ захват центра }');
    expect(parsed(text).nodes[0]?.comment).toBe('захват центра');
  });
});

describe('PGN: перенос строк при сборке', () => {
  it('длинная запись переносится по строкам: PGN читается глазами', () => {
    
    const pgn = parsed(
      '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3',
    );

    
    const text = treeToPgn(treeFromPgnNodes(pgn.startFen, pgn.nodes));
    const lines = text.split('\n');

    
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.every((line) => line.length <= 80)).toBe(true);
  });
});

describe('PGN: значки качества хода (NAG)', () => {
  it('значок из NAG становится пометкой хода: `$6` — это `?!`', () => {
    
    const pgn = parsed('1. e4 $1 e5 2. Nf3 $6 Nc6');

    
    expect(pgn.nodes.map((move) => [move.san, move.glyph ?? null])).toEqual([
      ['e4', '!'],
      ['e5', null],
      ['Nf3', '?!'],
      ['Nc6', null],
    ]);
  });

  it('значок, записанный у хода, читается так же, как NAG', () => {
    
    const pgn = parsed('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6?! dxc6');

    
    expect(pgn.nodes[6]?.san).toBe('Bxc6');
    expect(pgn.nodes[6]?.glyph).toBe('?!');
  });

  it('NAG может быть приклеен к ходу: `Nf3$6` — тот же `?!`', () => {
    
    const pgn = parsed('1. e4 e5 2. Nf3$6 Nc6');

    
    expect(pgn.nodes[2]?.san).toBe('Nf3');
    expect(pgn.nodes[2]?.glyph).toBe('?!');
  });

  it('отдельно стоящий значок (`e4 ?!`) — тоже пометка, а не ход', () => {
    
    const pgn = parsed('1. e4 ?! e5 2. Nf3');

    
    expect(pgn.nodes.map((move) => [move.san, move.glyph ?? null])).toEqual([
      ['e4', '?!'],
      ['e5', null],
      ['Nf3', null],
    ]);
  });

  it('второй значок у хода запись не переписывает: первый важнее', () => {
    
    const pgn = parsed('1. e4?! ?! e5');

    
    expect(pgn.nodes[0]?.glyph).toBe('?!');
  });

  it('значок без предыдущего хода никому не достаётся и партию не ломает', () => {
    
    const pgn = parsed('?! 1. e4 e5');

    
    expect(pgn.nodes.map((move) => move.glyph ?? null)).toEqual([null, null]);
  });

  it('оценка позиции значком хода не становится: `$15` — не пометка', () => {
    
    const pgn = parsed('1. e4 e5 2. Nf3 $15 Nc6');

    
    expect(pgn.nodes.map((move) => move.glyph ?? null)).toEqual([null, null, null, null]);
  });

  it('значок печатается обратно при сборке PGN: круг остаётся обратимым', () => {
    
    const pgn = parsed('1. e4 $1 e5 2. Nf3 $6 Nc6');

    
    const text = treeToPgn(treeFromPgnNodes(pgn.startFen, pgn.nodes));

    
    expect(text).toContain('e4! e5');
    expect(text).toContain('Nf3?! Nc6');
  });

  it('значок виден и у хода вариации', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 $2 2. Nf3) 2. Nf3');

    
    const tokens = variationTokens(pgn.nodes[1]?.variations ?? [], 'v1');
    const moves = tokens.filter((token) => token.kind === 'move');

    
    expect(moves).toEqual([
      expect.objectContaining({ san: 'c5', glyph: '?' }),
      expect.objectContaining({ san: 'Nf3' }),
    ]);
  });
});

describe('PGN: разметка позиции ([%cal]/[%csl])', () => {
  it('разметка комментария относится к позиции после хода', () => {
    
    const pgn = parsed('1. e4 { [%cal Rd1d4,Ge2e4] [%csl Gf3] } e5');

    
    expect(pgn.nodes[0]?.comment).toBeUndefined();
    expect(pgn.nodes[0]?.markup).toEqual({
      arrows: [
        { from: 'd1', to: 'd4', color: 'red' },
        { from: 'e2', to: 'e4', color: 'green' },
      ],
      squares: [{ square: 'f3', color: 'green' }],
    });
    
    expect(pgn.nodes[1]?.markup).toBeUndefined();
  });

  it('разметка комментария до первого хода — про стартовую позицию', () => {
    
    const pgn = parsed('{ [%csl Be4] } 1. e4 e5');

    
    expect(pgn.nodes[0]?.beforeMarkup).toEqual({
      arrows: [],
      squares: [{ square: 'e4', color: 'blue' }],
    });
  });

  it('разметка едет в дерево разбора: её рисует доска по позиции узла', () => {
    
    const pgn = parsed('{ [%csl Be4] } 1. e4 { [%cal Ge2e4] } e5');

    
    const tree = treeFromPgnNodes(pgn.startFen, pgn.nodes);
    const firstMove = tree.nodes.get(tree.nodes.get(ROOT_NODE_ID)?.children[0] ?? '');

    
    expect(firstMove?.markup?.arrows).toEqual([{ from: 'e2', to: 'e4', color: 'green' }]);
    expect(firstMove?.beforeMarkup?.squares).toEqual([{ square: 'e4', color: 'blue' }]);
  });

  it('комментарий без текста, но с разметкой, партию не теряет', () => {
    
    const pgn = parsed('1. e4 { [%cal Ge2e4] } e5');

    
    expect(sansOf(pgn.nodes)).toBe('e4 e5');
    expect(pgn.nodes[0]?.markup?.arrows).toHaveLength(1);
  });

  it('экспорт печатает разметку блоком: круг остаётся обратимым', () => {
    
    const pgn = parsed('1. e4 { [%cal Rd1d4] [%csl Gf3] } e5');

    
    const text = treeToPgn(treeFromPgnNodes(pgn.startFen, pgn.nodes));

    
    expect(text).toContain('e4 { [%cal Rd1d4] [%csl Gf3] }');
    const again = parsed(text);
    expect(again.nodes[0]?.markup).toEqual(pgn.nodes[0]?.markup);
  });
});

describe('PGN: оценка позиции ([%cal]-соседи, NAG 10…19)', () => {
  it('оценка из NAG становится знаком у хода: `$15` — «у чёрных чуть лучше»', () => {
    
    const pgn = parsed('1. e4 $14 e5 $15 2. Nf3 $11');

    
    expect(pgn.nodes.map((move) => [move.san, move.evaluation ?? null])).toEqual([
      ['e4', '⩲'],
      ['e5', '⩱'],
      ['Nf3', null],
    ]);
  });

  it('оценка читается и приклеенной к ходу, и отдельным токеном', () => {
    
    const pgn = parsed('1. e4$16 e5 $17');

    
    expect(pgn.nodes.map((move) => [move.san, move.evaluation ?? null])).toEqual([
      ['e4', '±'],
      ['e5', '∓'],
    ]);
  });

  it('вторая оценка у хода первую не переписывает', () => {
    
    const pgn = parsed('1. e4?! $15 e5');

    
    expect(pgn.nodes[0]?.glyph).toBe('?!');
    expect(pgn.nodes[0]?.evaluation).toBe('⩱');
  });

  it('оценка едет в дерево и печатается обратно своим NAG', () => {
    
    const pgn = parsed('1. e4 $14 e5 (1... c5 $17 2. Nf3) 2. Nf3');

    
    const tree = treeFromPgnNodes(pgn.startFen, pgn.nodes);
    const first = tree.nodes.get(tree.nodes.get(ROOT_NODE_ID)?.children[0] ?? '');
    const text = treeToPgn(tree);

    
    expect(first?.evaluation).toBe('⩲');
    expect(text).toContain('e4 $14');
    expect(text).toContain('c5 $17');
  });

  it('оценка после комментария остаётся у того же хода, а после скобки не достаётся никому', () => {
    
    const pgn = parsed('1. e4 { обычный ход } $14 e5 (1... c5) $19 2. Nf3');

    
    expect(pgn.nodes.map((move) => [move.san, move.evaluation ?? null])).toEqual([
      ['e4', '⩲'],
      ['e5', null],
      ['Nf3', null],
    ]);
  });

  it('повтор оценки первую не переписывает, а оценка без хода никому не достаётся', () => {
    
    const pgn = parsed('$15 1. e4 $14 $17 e5');

    
    expect(pgn.nodes[0]?.evaluation).toBe('⩲');
    expect(pgn.nodes[1]?.evaluation).toBeUndefined();
  });

  it('знак оценки доезжает и до токенов вариации', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 $16 2. Nf3) 2. Nf3');

    
    const moves = variationTokens(pgn.nodes[1]?.variations ?? [], 'v1').filter(
      (token) => token.kind === 'move',
    );

    
    expect(moves[0]).toEqual(expect.objectContaining({ san: 'c5', evaluation: '±' }));
  });
});

describe('PGN: числовая оценка записи ([%eval])', () => {
  it('оценка из комментария становится числом у своего хода', () => {
    
    const pgn = parsed('1. e4 { [%eval 0.24] захват центра } e5 { [%eval -1.2] }');

    
    expect(pgn.nodes.map((move) => [move.san, move.evalCp ?? null])).toEqual([
      ['e4', 24],
      ['e5', -120],
    ]);
  });

  it('мат из записи читается крайним значением', () => {
    
    const pgn = parsed('1. e4 { [%eval #-3] } e5');

    
    expect(pgn.nodes[0]?.evalCp).toBe(-MATE_SCORE_CP);
  });

  it('оценка не портит текст комментария и доезжает до вариации', () => {
    
    const pgn = parsed('1. e4 e5 (1... c5 { [%eval 0.4] сицилианская } 2. Nf3)');

    
    expect(pgn.nodes[1]?.comment).toBeUndefined();
    expect(pgn.nodes[1]?.variations?.[0]?.[0]?.comment).toBe('сицилианская');
    const moves = variationTokens(pgn.nodes[1]?.variations ?? [], 'v1').filter(
      (token) => token.kind === 'move',
    );
    expect(moves[0]).toEqual(expect.objectContaining({ san: 'c5', evalCp: 40 }));
  });

  it('оценка без числа и повтор у хода: первая остаётся, вторая не переписывает', () => {
    
    const pgn = parsed('1. e4 { [%eval ?] } e5 { [%eval 0.5] } { [%eval 0.9] } Nf3');

    
    expect(pgn.nodes[0]?.evalCp).toBeUndefined();
    expect(pgn.nodes[1]?.evalCp).toBe(50);
    expect(pgn.nodes[2]?.evalCp).toBeUndefined();
  });

  it('оценка до первого хода никому не достаётся: у неё нет хода', () => {
    
    const pgn = parsed('{ [%eval 0.3] } 1. e4 e5');

    
    expect(pgn.nodes.map((move) => [move.san, move.evalCp ?? null])).toEqual([
      ['e4', null],
      ['e5', null],
    ]);
  });

  it('оценка едет и в токены списка ходов: числа видно рядом с ходом', () => {
    
    const pgn = parsed('1. e4 { [%eval 0.24] } e5 { [%eval #-3] }');

    
    const tree = treeFromPgnNodes(pgn.startFen, pgn.nodes);
    const moves = moveListTokens(tree).filter((token) => token.kind === 'move');

    
    expect(moves.map((token) => [token.san, token.evalCp ?? null])).toEqual([
      ['e4', 24],
      ['e5', -MATE_SCORE_CP],
    ]);
  });

  it('числовая оценка едет в дерево и в токены списка', () => {
    
    const pgn = parsed('1. e4 { [%eval 0.24] } e5');

    
    const tree = treeFromPgnNodes(pgn.startFen, pgn.nodes);
    const first = tree.nodes.get(tree.nodes.get(ROOT_NODE_ID)?.children[0] ?? '');

    
    
    
    expect(first?.evalCp).toBe(24);
    expect(first?.evaluation).toBeUndefined();
  });
});

describe('PGN: чистка аннотаций', () => {
  it('комментарии и аннотации убираются, ходы остаются', () => {
    
    expect(stripPgnAnnotations('1. e4 { [%eval 0.24] } e5 ; note')).toBe('1. e4 e5');
  });

  it('заголовки позиции сохраняются: без них партия из позиции не соберётся', () => {
    
    const fromPosition = '[SetUp "1"]\n[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]\n\n1. Rh8+';

    
    const cleaned = stripPgnAnnotations(fromPosition);

    
    expect(cleaned).toContain('[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]');
    expect(cleaned.trimEnd().endsWith('1. Rh8+')).toBe(true);
  });
});

describe('PGN: сборка из дерева', () => {
  it('линия из дерева печатается как PGN и разбирается обратно', () => {
    
    const line = treeToPgn(treeOfLine(DEFAULT_POSITION, ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']));

    
    expect(line).toBe('1. e4 e5 2. Nf3 Nc6 3. Bb5');
    expect(sansOf(parsed(line).nodes)).toBe('e4 e5 Nf3 Nc6 Bb5');
  });

  it('партия за чёрных печатается с заголовками и ходом с многоточием', () => {
    
    const blackStart = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

    
    const line = treeToPgn(treeOfLine(blackStart, ['e5', 'Nf3']));

    
    expect(line.startsWith('[SetUp "1"]')).toBe(true);
    expect(line).toContain('1... e5 2. Nf3');
    expect(sansOf(parsed(line).nodes)).toBe('e5 Nf3');
  });

  it('круг с вариациями сохраняет структуру и текст', () => {
    
    const text = '1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6 (2... d6 3. d4)';

    
    const first = parsed(text);
    const exported = treeToPgn(treeFromPgnNodes(first.startFen, first.nodes));
    const second = parsed(exported);

    
    expect(structure(second.nodes)).toEqual(structure(first.nodes));
    expect(treeToPgn(treeFromPgnNodes(second.startFen, second.nodes))).toBe(exported);
    expect(exported.startsWith('[SetUp')).toBe(false);
  });

  it('дерево из позиции: заголовки и вариации едут вместе', () => {
    
    const pgn = parsed(
      '[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]\n\n1. Rh8+ Kf7 (1... Kd7 2. Ra8) 2. Ra8',
    );

    
    expect(pgn.startFen).toBe('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
    expect(sansOf(pgn.nodes)).toBe('Rh8+ Kf7 Ra8');
    expect(pgn.nodes[1]?.variations[0]?.map((move) => move.san).join(' ')).toBe('Kd7 Ra8');

    
    const exported = treeToPgn(treeFromPgnNodes(pgn.startFen, pgn.nodes));
    expect(exported.startsWith('[SetUp "1"]')).toBe(true);
    expect(exported).toContain('(1... Kd7');
  });
});

describe('PGN: линия из сыгранных ходов', () => {
  it('для стандартного старта печатается без заголовков', () => {
    
    const pgn = pgnFromSans(DEFAULT_POSITION, ['e4', 'e5', 'Nf3']);

    
    expect(pgn).toContain('1. e4 e5 2. Nf3');
    expect(pgn).not.toContain('[FEN');
    expect(sansOf(parsed(pgn).nodes)).toBe('e4 e5 Nf3');
  });

  it('пустой список ходов — пустой текст', () => {
    
    expect(pgnFromSans(DEFAULT_POSITION, []).trim()).toBe('');
  });

  it('нелегальный ход обрывает линию, а не роняет печать', () => {
    
    const pgn = pgnFromSans(DEFAULT_POSITION, ['e4', 'e4', 'Nf3']);

    
    expect(sansOf(parsed(pgn).nodes)).toBe('e4');
  });

  it('нестандартный старт печатается с заголовками', () => {
    
    expect(pgnFromSans('8/8/8/8/8/8/4K3/7k w - - 0 1', ['Kd2']).startsWith('[SetUp "1"]')).toBe(
      true,
    );
  });

  it('битый стартовый FEN не роняет печать', () => {
    
    expect(pgnFromSans('не fen', ['e4'])).toBe('');
  });
});

describe('PGN: комментарии в вариациях (материал Lichess)', () => {
  
  const STUDY = `[Event "*****"]
[Date "????.??.??"]
[White "Упражнение 2.4"]
[Result "1-0"]
[Variant "Standard"]
[StudyName "QGD"]
[ChapterName "Упражнение 2.4"]
[Annotator "https://lichess.org/@/Sacrifice_chaser"]
[FEN "b2rrbkB/p1qn1p1p/2n1p1pP/2p5/1pP3N1/1P1P1NP1/1Q3PB1/R3R1K1 w - - 0 29"]
[SetUp "1"]

{ Это блестяще сработало в партии, но лучшим и более красивым вариантом было }
29. Qg7+!! (29. Bf6!? Ne7?? (29... Rc8 30. Be5 Qb6 (30... Qd8 31. Bd6 f6 32. Bxf8 Kxf8 33. d4 { с решающим перевесом у белых }) 31. Bd6 Nd4 32. Nxd4 cxd4 33. c5 { и у белых явно лучше. }) 30. Nfe5! { и черные сдались. 1-0 Ansell,S (2334) - Cyborowski,L (2505) Daventry 2020 }) 29... Bxg7 30. hxg7! h5 31. Nh6+ Kh7 32. Nxf7! Rxh8 33. gxh8=Q+ Rxh8 34. N3g5+! Kg8 35. Rxe6! { и белые выигрывают. } 1-0`;

  
  function textsOf(nodes: readonly PgnMove[]): string[] {
    return nodes.flatMap((move) => [
      ...(move.beforeComment ? [move.beforeComment] : []),
      ...(move.comment ? [move.comment] : []),
      ...move.variations.flatMap((line) => textsOf(line)),
    ]);
  }

  
  function findBySan(nodes: readonly PgnMove[], san: string): PgnMove | null {
    for (const move of nodes) {
      if (move.san === san) return move;
      for (const line of move.variations) {
        const found = findBySan(line, san);
        if (found) return found;
      }
    }
    return null;
  }

  it('ни один текст не теряется: и шапка, и ветки целиком', () => {
    
    const pgn = parsed(STUDY);

    
    expect(textsOf(pgn.nodes)).toEqual([
      'Это блестяще сработало в партии, но лучшим и более красивым вариантом было',
      'с решающим перевесом у белых',
      'и у белых явно лучше.',
      'и черные сдались. 1-0 Ansell,S (2334) - Cyborowski,L (2505) Daventry 2020',
      'и белые выигрывают.',
    ]);
  });

  it('текст стоит на своём ходу: ветки и главная линия не перемешались', () => {
    
    const pgn = parsed(STUDY);

    
    expect(pgn.nodes[0]?.beforeComment).toContain('Это блестяще сработало');
    expect(pgn.nodes[0]?.san).toBe('Qg7+');
    expect(findBySan(pgn.nodes, 'Rxe6')?.comment).toBe('и белые выигрывают.');
    expect(findBySan(pgn.nodes, 'Nfe5')?.comment).toContain('и черные сдались');
    expect(findBySan(pgn.nodes, 'd4')?.comment).toBe('с решающим перевесом у белых');
    expect(findBySan(pgn.nodes, 'c5')?.comment).toBe('и у белых явно лучше.');
    
    expect(sansOf(pgn.nodes)).toBe(
      'Qg7+ Bxg7 hxg7 h5 Nh6+ Kh7 Nxf7 Rxh8 gxh8=Q+ Rxh8 N3g5+ Kg8 Rxe6',
    );
  });

  it('текст из ветки доезжает до списка ходов вариации', () => {
    
    const pgn = parsed(STUDY);
    const tokens = moveListTokens(treeFromPgnNodes(pgn.startFen, pgn.nodes));
    const comments = tokens.filter((token) => token.kind === 'comment');

    
    const better = comments.find((token) => token.text === 'и у белых явно лучше.');
    expect(better?.depth).toBeGreaterThan(0);
  });
});
