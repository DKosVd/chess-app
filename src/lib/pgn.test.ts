import { Chess, DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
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
