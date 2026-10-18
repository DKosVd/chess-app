import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { play, turnOf } from '@/features/board/utils/chess-utils';
import {
  canonicalUci,
  sameUciMove,
  solutionFromCard,
  solutionFromPgn,
  solutionFromUci,
  solveLimitOf,
  lineNotes,
  mainlineMovesOf,
  solutionNodeById,
  viewTreeFromPgn,
  viewTreeFromSolution,
  type SolutionLine,
  type SolutionNode,
} from '@/features/board/utils/solution';




function fenAfter(fen: string, uci: string): string {
  const played = play(fen, uci);
  if (!played) throw new Error(`Ход ${uci} в тесте нелегален`);
  return played.fen;
}


function lineOf(line: SolutionLine | null): SolutionLine {
  if (!line) throw new Error('Решение не построено');
  return line;
}


function nodesOf(tree: { rootChildren: SolutionNode[] }): SolutionNode[] {
  const rows: SolutionNode[] = [];
  const walk = (nodes: readonly SolutionNode[]) => {
    for (const node of nodes) {
      rows.push(node);
      walk(node.children ?? []);
    }
  };
  walk(tree.rootChildren);
  return rows;
}


function chainOf(tree: { rootChildren: SolutionNode[] }) {
  return nodesOf(tree).map((node) => ({
    id: node.id,
    uci: node.uciMove,
    reply: node.replyUci ?? null,
  }));
}


function nodeAt(line: SolutionLine, index: number): SolutionNode {
  const node = nodesOf(line.tree)[index];
  if (!node) throw new Error('Узла с таким номером нет');
  return node;
}

describe('Рокировка: две записи одного хода', () => {
  it('альтернативная запись приводится к стандартной', () => {
    
    expect(canonicalUci('e2e4')).toBe('e2e4');
    expect(canonicalUci('e1h1')).toBe('e1g1');
    expect(canonicalUci('e1a1')).toBe('e1c1');
    expect(canonicalUci('e8h8')).toBe('e8g8');
    expect(canonicalUci('e8a8')).toBe('e8c8');
  });

  it('сверка хода: записи рокировки равнозначны, разные ходы — нет', () => {
    
    expect(sameUciMove('e2e4', 'e2e4')).toBe(true);
    expect(sameUciMove('e1h1', 'e1g1')).toBe(true);
    expect(sameUciMove('e1g1', 'e1h1')).toBe(true);
    expect(sameUciMove('e8a8', 'e8c8')).toBe(true);
    
    expect(sameUciMove('e1h1', 'e1a1')).toBe(false);
    expect(sameUciMove('e2e4', 'd2d4')).toBe(false);
    expect(sameUciMove('e7e8', 'e7e8q')).toBe(false);
  });
});

describe('PGN всей партии: префикс до задачи', () => {
  
  const GAME = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6'];
  const PGN = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';

  
  function after(count: number): string {
    let fen = DEFAULT_POSITION;
    for (const uci of GAME.slice(0, count)) fen = fenAfter(fen, uci);
    return fen;
  }

  it('ходы до позиции задачи уходят в префикс, решение начинается с неё', () => {
    
    const taskFen = after(4);

    
    const line = lineOf(solutionFromPgn(PGN, 'w', taskFen));

    
    expect(line.fen).toBe(taskFen);
    expect(line.prefix?.moves.map((move) => move.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(chainOf(line.tree)).toEqual([{ id: 'n0', uci: 'f1b5', reply: 'a7a6' }]);
  });

  it('префикса нет: старт партии и чужой FEN считаются решением целиком', () => {
    
    const fromStart = lineOf(solutionFromPgn(PGN, 'w', after(0)));
    expect(fromStart.prefix).toBeUndefined();
    expect(chainOf(fromStart.tree)[0]?.uci).toBe('e2e4');

    
    
    const foreign = lineOf(solutionFromPgn(PGN, 'w', fenAfter(DEFAULT_POSITION, 'd2d4')));
    expect(foreign.prefix).toBeUndefined();
    expect(foreign.fen).toBe(DEFAULT_POSITION);
  });

  it('предел решения едет с линией, а без него линия решается целиком', () => {
    
    const capped = lineOf(solutionFromPgn(PGN, 'w', after(0), 2));

    
    expect(capped.movesToSolve).toBe(2);

    
    
    expect(lineOf(solutionFromPgn(PGN, 'w', after(0), 0)).movesToSolve).toBe(0);
    expect(lineOf(solutionFromPgn(PGN, 'w', after(0), null)).movesToSolve).toBeNull();
    
    expect(lineOf(solutionFromPgn(PGN, 'w', after(0))).movesToSolve).toBeUndefined();
  });

  it('предел включается только на положительном числе', () => {
    
    expect(solveLimitOf(2)).toBe(2);
    expect(solveLimitOf(0)).toBeNull();
    expect(solveLimitOf(null)).toBeNull();
    expect(solveLimitOf(undefined)).toBeNull();
    
    expect(solveLimitOf(-3)).toBeNull();
  });
});

describe('Линия задачи из карточки: PGN партии или дамп пазла', () => {
  const GAME = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5', 'a7a6'];
  const PGN = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';

  
  function after(count: number): string {
    let fen = DEFAULT_POSITION;
    for (const uci of GAME.slice(0, count)) fen = fenAfter(fen, uci);
    return fen;
  }

  it('есть PGN — линия с префиксом партии до позиции задачи', () => {
    
    const taskFen = after(4);

    
    const line = lineOf(solutionFromCard({ fen: taskFen, pgn: PGN, moves: 'f1b5 a7a6' }));

    
    expect(line.fen).toBe(taskFen);
    expect(line.prefix?.moves.map((move) => move.san)).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(chainOf(line.tree)).toEqual([{ id: 'n0', uci: 'f1b5', reply: 'a7a6' }]);
  });

  it('PGN нет — работает дамп Lichess: префикса нет, доска после вводного хода', () => {
    
    const fen = '2k5/ppp5/4R1p1/6B1/6K1/6P1/PPP2r2/3r4 w - - 6 29';

    
    const line = lineOf(solutionFromCard({ fen, moves: 'e6e8 c8d7 e8d8' }));

    
    expect(line.prefix).toBeUndefined();
    expect(line.fen).toBe(fenAfter(fen, 'e6e8'));
  });

  it('ни PGN, ни ходов — решать нечего', () => {
    expect(solutionFromCard({ fen: DEFAULT_POSITION })).toBeNull();
    expect(solutionFromCard({ fen: DEFAULT_POSITION, pgn: '   ', moves: '' })).toBeNull();
  });
});

describe('Решение из PGN', () => {
  it('линия становится цепочкой «ход игрока + автоответ соперника»', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5'));

    
    expect(line.fen).toBe(DEFAULT_POSITION);
    expect(chainOf(line.tree)).toEqual([
      { id: 'n0', uci: 'e2e4', reply: 'e7e5' },
      { id: 'n2', uci: 'g1f3', reply: 'b8c6' },
      { id: 'n4', uci: 'f1b5', reply: null },
    ]);
  });

  it('саб-линия вариации становится принятой альтернативой хода', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3 (2. Bc4 Nf6) 2... Nc6'));
    const knight = nodeAt(line, 1);

    
    expect(knight.uciMove).toBe('g1f3');
    expect(knight.san).toBe('Nf3');
    expect(knight.acceptedAlternatives).toEqual(['f1c4']);
    expect(knight.isDecisionPoint).toBe(true);
    expect(nodeAt(line, 0).isDecisionPoint).toBe(false);
  });

  it('рокировка: ход игрока принимается и в записи «король на ладью»', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O'));
    const castle = nodeAt(line, 3);

    
    expect(castle.uciMove).toBe('e1g1');
    expect(castle.acceptedAlternatives).toContain('e1h1');
    expect(castle.replyUci ?? null).toBeNull();
  });

  it('позиция из заголовка [FEN]: мат в один ход — единственный узел', () => {
    
    const fen = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';

    
    const line = lineOf(solutionFromPgn(`[FEN "${fen}"]\n\n1. Re8#`, 'w'));

    
    expect(line.fen).toBe(fen);
    expect(chainOf(line.tree)).toEqual([{ id: 'n0', uci: 'e1e8', reply: null }]);
    expect(nodeAt(line, 0).san?.endsWith('#')).toBe(true);
  });

  it('сторона задачи из контракта: вводный ход соперника играется до игрока', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3', 'b'));

    
    expect(line.fen).toBe(fenAfter(DEFAULT_POSITION, 'e2e4'));
    expect(turnOf(line.fen)).toBe('b');
    expect(chainOf(line.tree)).toEqual([{ id: 'n1', uci: 'e7e5', reply: 'g1f3' }]);
  });

  it('решать нечего — решения нет', () => {
    
    expect(solutionFromPgn('')).toBeNull();
    expect(solutionFromPgn('1. e4 e5 e5')).toBeNull();
    expect(solutionFromPgn('1. e4', 'b')).toBeNull();
  });
});

describe('Дерево просмотра решения: вся линия, включая ответы соперника', () => {
  it('ответы соперника становятся узлами, SAN считан по позиции', () => {
    
    
    const line = lineOf(
      solutionFromUci('8/1p6/1Kp1k3/8/4BP2/8/7p/8 w - - 2 47', 'b6b7 c6c5 b7b6 c5c4 b6c5 c4c3'),
    );

    
    const view = viewTreeFromSolution(line);

    
    expect(chainOf(line.tree)).toEqual([
      { id: 'n1', uci: 'c6c5', reply: 'b7b6' },
      { id: 'n3', uci: 'c5c4', reply: 'b6c5' },
      { id: 'n5', uci: 'c4c3', reply: null },
    ]);

    
    const moves = nodesOf(view);
    expect(moves.map((node) => node.uciMove)).toEqual(['c6c5', 'b7b6', 'c5c4', 'b6c5', 'c4c3']);
    
    expect(moves.map((node) => node.san)).toEqual(['c5', 'Kb6', 'c4', 'Kc5', 'c3']);
    
    expect(new Set(moves.map((node) => node.id)).size).toBe(moves.length);
    
    expect(moves.every((node) => node.replyUci === null && !node.isDecisionPoint)).toBe(true);
  });

  it('цепочку просмотра можно проиграть до конца — так работает прыжок «в конец»', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5'));

    
    let fen = line.fen;
    for (const node of nodesOf(viewTreeFromSolution(line))) {
      const played = play(fen, node.uciMove);
      if (!played) throw new Error(`Ход ${node.uciMove} в просмотре нелегален`);
      fen = played.fen;
    }

    
    const expected = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5'].reduce(
      (position, uci) => fenAfter(position, uci),
      DEFAULT_POSITION,
    );
    expect(fen).toBe(expected);
  });

  it('линия без ответов — те же ходы, лишних узлов нет', () => {
    
    const line = lineOf(solutionFromUci('6k1/5Q2/6K1/8/8/8/8/8 b - - 0 1', 'g8h8 f7g7'));

    
    const moves = nodesOf(viewTreeFromSolution(line));

    
    expect(moves.map((node) => node.uciMove)).toEqual(['f7g7']);
    expect(moves[0]?.san).toBe('Qg7#');
  });

  it('битая линия не роняет просмотр: нелегальный ход и ответ узлов не плодят', () => {
    
    
    const line: SolutionLine = {
      fen: DEFAULT_POSITION,
      tree: {
        rootChildren: [
          
          { id: 'n0', uciMove: 'e2e5', san: 'Ke5', replyUci: 'a1a8', children: [] },
          
          { id: 'n1', uciMove: 'g1f3', san: null, replyUci: 'e7e5', children: [] },
          
          { id: 'n2', uciMove: 'b1b5', san: null, replyUci: null, children: [] },
          
          { id: 'n3', uciMove: 'e2e4', san: null, replyUci: null },
        ],
      },
    };

    
    const moves = nodesOf(viewTreeFromSolution(line));

    
    
    
    expect(moves.map((node) => [node.uciMove, node.san])).toEqual([
      ['e2e5', 'Ke5'],
      ['g1f3', 'Nf3'],
      ['e7e5', 'e5'],
      ['b1b5', null],
      ['e2e4', 'e4'],
    ]);
  });
});

describe('Дерево просмотра решения: ветки хода', () => {
  it('ветка хода стоит рядом с ним, а ответы соперника продолжают главную линию', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 (1. d4 d5) e5 2. Nf3', 'w'));

    
    const tree = viewTreeFromSolution(line);

    
    expect(tree.rootChildren.map((node) => node.uciMove)).toEqual(['e2e4', 'd2d4']);
    expect(tree.rootChildren[0]?.children?.map((node) => node.uciMove)).toEqual(['e7e5']);
    
    expect(tree.rootChildren[1]?.san).toBe('d4');
  });
});

describe('Дерево просмотра из PGN (идея, партия)', () => {
  it('ходы обеих сторон — узлы, точки решения не выставляются', () => {
    
    const line = lineOf(viewTreeFromPgn('1. e4 e5 2. Nf3'));

    
    expect(chainOf(line.tree).map((node) => node.uci)).toEqual(['e2e4', 'e7e5', 'g1f3']);
    expect(chainOf(line.tree).every((node) => node.reply === null)).toBe(true);
    expect(nodesOf(line.tree).some((node) => node.isDecisionPoint)).toBe(false);
  });

  it('саб-линия становится боковой веткой того же хода', () => {
    
    const line = lineOf(viewTreeFromPgn('1. e4 (1. d4 d5) e5 2. Nf3'));

    
    const [main, side] = line.tree.rootChildren;
    expect(main?.uciMove).toBe('e2e4');
    expect(side?.uciMove).toBe('d2d4');
    expect(side?.children?.map((node) => node.uciMove)).toEqual(['d7d5']);
    
    expect(main?.children?.map((node) => node.uciMove)).toEqual(['e7e5']);
  });

  it('id узлов уникальны — они идут в ключи списков', () => {
    
    const line = lineOf(viewTreeFromPgn('1. e4 (1. d4) e5 (1... c5) 2. Nf3'));
    const ids = nodesOf(line.tree).map((node) => node.id);

    
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('старт берётся из тега FEN, а мусор и пустой текст дают null', () => {
    
    const line = viewTreeFromPgn('[FEN "8/8/8/8/8/8/8/k6K b - - 0 1"]\n\n1... Kb1');

    
    expect(line?.fen).toBe('8/8/8/8/8/8/8/k6K b - - 0 1');
    expect(line?.tree.rootChildren[0]?.uciMove).toBe('a1b1');
    expect(viewTreeFromPgn('')).toBeNull();
    expect(viewTreeFromPgn('это не шахматы')).toBeNull();
    
    expect(viewTreeFromPgn('[Event "Пустая партия"]')).toBeNull();
  });
});

describe('Решение из дампа Lichess (fen + UCI-строка)', () => {
  it('вводный полуход играется до игрока: доска открывается на задаче', () => {
    
    const fen = '2k5/ppp5/4R1p1/6B1/6K1/6P1/PPP2r2/3r4 w - - 6 29';

    
    const line = lineOf(solutionFromUci(fen, 'e6e8 c8d7 e8d8'));

    
    expect(line.fen).toBe(fenAfter(fen, 'e6e8'));
    expect(turnOf(line.fen)).toBe('b');
    expect(chainOf(line.tree)).toEqual([{ id: 'n1', uci: 'c8d7', reply: 'e8d8' }]);
  });

  it('несколько ходов игрока складываются в цепочку с ответами', () => {
    
    const line = lineOf(solutionFromUci(DEFAULT_POSITION, 'e2e4 e7e5 g1f3 b8c6 f1b5'));

    
    expect(line.fen).toBe(fenAfter(DEFAULT_POSITION, 'e2e4'));
    expect(chainOf(line.tree)).toEqual([
      { id: 'n1', uci: 'e7e5', reply: 'g1f3' },
      { id: 'n3', uci: 'b8c6', reply: 'f1b5' },
    ]);
  });

  it('рокировка в дампе записана «королём на ладью» — ход играется и принимается', () => {
    
    const line = lineOf(
      solutionFromUci(DEFAULT_POSITION, 'e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 e1h1', 'w'),
    );
    const castle = nodeAt(line, 3);

    
    expect(line.fen).toBe(DEFAULT_POSITION);
    expect(castle.uciMove).toBe('e1h1');
    expect(castle.acceptedAlternatives).toEqual(['e1g1']);
    expect(castle.replyUci ?? null).toBeNull();
  });

  it('ход ладьи с e1 на край не путается с рокировкой', () => {
    
    
    
    const line = lineOf(solutionFromUci('4k3/8/8/8/8/8/8/1K2R3 w - - 0 1', 'e1h1 e8d8', 'w'));

    
    expect(nodeAt(line, 0).san).toBe('Rh1');
    expect(chainOf(line.tree)[0]).toMatchObject({ uci: 'e1h1', reply: 'e8d8' });
  });

  it('дамп знает только один мат: второй ответ приходит правилом режима', () => {
    
    
    const line = lineOf(solutionFromUci('6k1/5ppp/8/8/8/8/1R6/R5K1 b - - 0 1', 'g8h8 a1a8'));

    
    
    expect(chainOf(line.tree)).toEqual([{ id: 'n1', uci: 'a1a8', reply: null }]);
    expect(nodeAt(line, 0).acceptedAlternatives).toEqual([]);
  });

  it('лишние пробелы не обрывают линию, а мусор и пустая строка дают null', () => {
    
    const spaced = lineOf(solutionFromUci(DEFAULT_POSITION, '  e2e4  e7e5  '));
    expect(chainOf(spaced.tree)).toEqual([{ id: 'n1', uci: 'e7e5', reply: null }]);

    
    expect(solutionFromUci(DEFAULT_POSITION, 'zz9')).toBeNull();
    expect(solutionFromUci(DEFAULT_POSITION, '   ')).toBeNull();
  });

  it('нелегальный ход в середине линии обрывает её, а не роняет разбор', () => {
    
    const line = lineOf(solutionFromUci(DEFAULT_POSITION, 'e2e4 e7e5 zz9'));

    
    expect(line.fen).toBe(fenAfter(DEFAULT_POSITION, 'e2e4'));
    expect(chainOf(line.tree)).toEqual([{ id: 'n1', uci: 'e7e5', reply: null }]);
  });
});

describe('Комментарии PGN в линии решения', () => {
  it('текст хода игрока, ответа соперника и шапки едет в узлы', () => {
    
    const line = lineOf(
      solutionFromPgn(
        '{ разбор игры } 1. e4 { захват центра } e5 { симметрия } 2. Nf3 { развиваемся } Nc6',
      ),
    );

    
    expect(nodeAt(line, 0).beforeComment).toBe('разбор игры');
    expect(nodeAt(line, 0).comment).toBe('захват центра');
    expect(nodeAt(line, 0).replyComment).toBe('симметрия');
    expect(nodeAt(line, 1).comment).toBe('развиваемся');
    expect(nodeAt(line, 1).replyComment).toBeUndefined();
  });

  it('дерево просмотра несёт тот же текст, и он на своём ходу', () => {
    
    const line = lineOf(viewTreeFromPgn('1. e4 { захват центра } e5 { симметрия }'));

    
    const nodes = nodesOf(line.tree);
    expect(nodes.map((node) => node.san)).toEqual(['e4', 'e5']);
    expect(nodes[0]?.comment).toBe('захват центра');
    expect(nodes[1]?.comment).toBe('симметрия');
  });

  it('текст шапки партии остаётся «до хода» и в дереве просмотра', () => {
    
    const line = lineOf(solutionFromPgn('{ разбор игры } 1. e4 e5 2. d4'));
    const view = viewTreeFromSolution(line);

    
    expect(nodesOf(view)[0]?.beforeComment).toBe('разбор игры');
    expect(nodesOf(view)[0]?.comment).toBeUndefined();
  });

  it('показ решения берёт текст из узлов решения, включая ответ соперника', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 { захват центра } e5 { симметрия }'));
    const view = viewTreeFromSolution(line);

    
    const nodes = nodesOf(view);
    expect(nodes.map((node) => node.san)).toEqual(['e4', 'e5']);
    expect(nodes.map((node) => node.comment)).toEqual(['захват центра', 'симметрия']);
  });
});

describe('Комментарии линии по UCI (lineNotes)', () => {
  
  const TASK_FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

  it('текст хода партии, решения и ответа соперника попадает в карту по UCI', () => {
    
    const line = lineOf(
      solutionFromPgn(
        '{ шапка партии } 1. e4 { захват центра } e5 2. Nf3 { развиваемся } Nc6 { ответ на развитие }',
        'w',
        TASK_FEN,
      ),
    );

    
    const notes = lineNotes(line);

    
    expect(notes.get('e2e4')?.beforeComment).toBe('шапка партии');
    
    expect(notes.get('e2e4')?.comment).toBe('захват центра');
    expect(notes.get('g1f3')?.comment).toBe('развиваемся');
    expect(notes.get('b8c6')?.comment).toBe('ответ на развитие');
    
    expect(notes.has('e7e5')).toBe(false);
  });

  it('текст «до хода» в префиксе и узел без детей — карта не теряет текст', () => {
    
    const line: SolutionLine = {
      fen: TASK_FEN,
      tree: {
        rootChildren: [{ id: 'n1', uciMove: 'g1f3', san: 'Nf3', beforeComment: 'перед ходом' }],
      },
      prefix: {
        startFen: DEFAULT_POSITION,
        moves: [{ san: 'e4', color: 'w', uci: 'e2e4', beforeComment: 'шапка партии' }],
      },
    };

    
    const notes = lineNotes(line);

    
    expect(notes.get('e2e4')?.beforeComment).toBe('шапка партии');
    expect(notes.get('g1f3')?.beforeComment).toBe('перед ходом');
  });

  it('линия без комментариев даёт пустую карту, а не записи с пустым текстом', () => {
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3'));
    expect(lineNotes(line).size).toBe(0);
  });

  it('вариации хода едут в заметку: ветка со своими ходами и текстами', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 (1. d4 {не то} d5) e5 2. Nf3', 'w'));

    
    const tokens = lineNotes(line).get('e2e4')?.variations ?? [];

    
    expect(tokens[0]).toEqual({ kind: 'open' });
    expect(tokens).toContainEqual(
      expect.objectContaining({ kind: 'move', san: 'd4', depth: 1, uci: 'd2d4' }),
    );
    expect(tokens).toContainEqual(
      expect.objectContaining({ kind: 'comment', text: 'не то', depth: 1 }),
    );
  });

  it('вариации ходов префикса тоже едут в карту: ветки видны и до задачи', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 (1. d4 d5) e5 2. Nf3', 'w', TASK_FEN));

    
    const tokens = lineNotes(line).get('e2e4')?.variations ?? [];

    
    expect(tokens).toContainEqual(
      expect.objectContaining({ kind: 'move', san: 'd4', depth: 1, uci: 'd2d4' }),
    );
  });

  it('ход без вариаций — в заметке нет пустого списка веток', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 {захват центра} e5', 'w'));

    
    expect(lineNotes(line).get('e2e4')?.variations).toBeUndefined();
  });
});

describe('Числовая оценка записи в решении (`[%eval]`)', () => {
  
  const TASK_FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

  it('оценка едет в узел решения, в ответ соперника и в показ решения', () => {
    
    const line = lineOf(
      solutionFromPgn('1. e4 { [%eval 0.24] } e5 { [%eval -0.5] } 2. Nf3 { [%eval 1.1] } Nc6'),
    );

    
    expect(nodesOf(line.tree).map((node) => node.evalCp ?? null)).toEqual([24, 110]);
    expect(nodeAt(line, 0).replyEvalCp).toBe(-50);
    
    expect(nodesOf(viewTreeFromSolution(line)).map((node) => node.evalCp ?? null)).toEqual([
      24,
      -50,
      110,
      null,
    ]);
  });

  it('префикс партии несёт оценку своих ходов: список печатает её при прокрутке', () => {
    
    const line = lineOf(
      solutionFromPgn('1. e4 { [%eval 0.24] } e5 { [%eval -0.5] } 2. Nf3 Nc6', 'w', TASK_FEN),
    );

    
    expect(line.prefix?.moves[0]?.evalCp).toBe(24);
    expect(line.prefix?.moves[1]?.evalCp).toBe(-50);
    expect(nodesOf(line.tree)[0]?.san).toBe('Nf3');
  });

  it('просмотр каталога из PGN видит те же числа', () => {
    
    const line = lineOf(viewTreeFromPgn('1. e4 { [%eval 0.3] } e5 { [%eval #-3] }'));

    
    expect(nodesOf(line.tree).map((node) => node.evalCp ?? null)).toEqual([30, -10000]);
  });

  it('заметки по UCI несут оценку хода, ответа и хода префикса', () => {
    
    
    const line = lineOf(
      solutionFromPgn(
        '1. e4 { [%eval 0.24] } e5 { [%eval -0.4] } 2. Nf3 { [%eval 0.9] } Nc6',
        'w',
        TASK_FEN,
      ),
    );

    
    const notes = lineNotes(line);

    
    expect(notes.get('e2e4')?.evalCp).toBe(24);
    expect(notes.get('e7e5')?.evalCp).toBe(-40);
    expect(notes.get('g1f3')?.evalCp).toBe(90);
    
    expect(notes.has('b8c6')).toBe(false);
    
    const replyRated = lineOf(solutionFromPgn('1. e4 e5 { [%eval -0.4] } 2. Nf3'));
    expect(lineNotes(replyRated).get('e7e5')?.evalCp).toBe(-40);
  });

  it('ходам без числа лишнего поля не достаётся', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3'));

    
    expect(nodesOf(line.tree)[0]?.evalCp).toBeUndefined();
    expect(nodesOf(viewTreeFromSolution(line))[1]?.evalCp).toBeUndefined();
  });
});

describe('Узел дерева по id', () => {
  it('находит и корневой узел, и вложенный: по нему берут разметку позиции', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 2. Nf3 (2. Bc4 Nf6) Nc6'));
    const tree = viewTreeFromSolution(line);
    const ids = nodesOf(tree).map((node) => node.id);
    const last = ids[ids.length - 1] ?? '';

    
    expect(solutionNodeById(tree, tree.rootChildren[0]?.id ?? '')).toBe(
      tree.rootChildren[0] ?? null,
    );
    expect(solutionNodeById(tree, last)?.id).toBe(last);
    expect(solutionNodeById(tree, 'нет-такого')).toBeNull();
  });
});

describe('Разметка PGN в префиксе партии', () => {
  it('разметка ходов до задачи остаётся при них: префикс её не теряет', () => {
    
    const pgn = '1. e4?! $14 { [%cal Ge2e4] } e5?? 2. Nf3 Nc6 3. Bb5 a6';
    const taskFen = fenAfter(
      fenAfter(fenAfter(fenAfter(DEFAULT_POSITION, 'e2e4'), 'e7e5'), 'g1f3'),
      'b8c6',
    );

    
    const line = lineOf(solutionFromPgn(pgn, 'w', taskFen));

    
    expect(line.prefix?.moves[0]?.markup?.arrows).toEqual([
      { from: 'e2', to: 'e4', color: 'green' },
    ]);
    expect(line.prefix?.moves[0]?.glyph).toBe('?!');
    expect(line.prefix?.moves[0]?.evaluation).toBe('⩲');
    expect(lineNotes(line).get('e2e4')?.markup?.arrows).toHaveLength(1);
    expect(lineNotes(line).get('e2e4')?.glyph).toBe('?!');
    expect(lineNotes(line).get('e2e4')?.evaluation).toBe('⩲');
    expect(lineNotes(line).get('e7e5')?.glyph).toBe('??');
    
    expect(line.prefix?.moves[1]?.markup).toBeUndefined();
  });
});

describe('Разметка PGN в линии решения', () => {
  it('значок качества едет в узел решения и в показ решения', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 $1 e5 2. Nf3 $6'));

    
    
    expect(nodesOf(line.tree).map((node) => node.glyph ?? null)).toEqual(['!', '?!']);
    expect(nodesOf(viewTreeFromSolution(line)).map((node) => node.glyph ?? null)).toEqual([
      '!',
      null,
      '?!',
    ]);
    
    expect(
      nodesOf(lineOf(viewTreeFromPgn('1. e4 $1 e5')).tree).map((node) => node.glyph ?? null),
    ).toEqual(['!', null]);
  });

  it('оценка позиции едет в узел, в просмотр каталога и в показ решения', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 $14 e5 $15 2. Nf3 $16'));

    
    expect(nodesOf(line.tree).map((node) => node.evaluation ?? null)).toEqual(['⩲', '±']);
    
    expect(nodesOf(viewTreeFromSolution(line)).map((node) => node.evaluation ?? null)).toEqual([
      '⩲',
      '⩱',
      '±',
    ]);
    
    expect(
      nodesOf(lineOf(viewTreeFromPgn('1. e4 $14 e5 $15')).tree).map(
        (node) => node.evaluation ?? null,
      ),
    ).toEqual(['⩲', '⩱']);
    
    const notes = lineNotes(line);
    expect(notes.get('e2e4')?.evaluation).toBe('⩲');
    
    const rated = lineOf(solutionFromPgn('1. e4?! $14 e5 2. Nf3?? $16'));
    expect(lineNotes(rated).get('e2e4')?.glyph).toBe('?!');
    expect(lineNotes(rated).get('g1f3')?.glyph).toBe('??');
    expect(notes.get('e7e5')?.evaluation).toBe('⩱');
    expect(notes.get('g1f3')?.evaluation).toBe('±');
  });

  it('значок ответа соперника список тоже печатает', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 e5 $6 2. Nf3'));

    
    const nodes = nodesOf(viewTreeFromSolution(line));

    
    expect(nodes.map((node) => [node.san, node.glyph ?? null])).toEqual([
      ['e4', null],
      ['e5', '?!'],
      ['Nf3', null],
    ]);
    
    const rated = lineOf(solutionFromPgn('1. e4 e5 $15 2. Nf3'));
    expect(nodesOf(viewTreeFromSolution(rated)).map((node) => node.evaluation ?? null)).toEqual([
      null,
      '⩱',
      null,
    ]);
    
    expect(lineNotes(rated).get('e7e5')?.evaluation).toBe('⩱');
    const marked = lineOf(solutionFromPgn('1. e4 e5?? 2. Nf3'));
    expect(lineNotes(marked).get('e7e5')?.glyph).toBe('??');
  });

  it('разметка хода едет в узел решения и в дерево показа', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 { [%cal Ge2e4] [%csl Gd4] } e5'));

    
    const node = nodesOf(line.tree)[0];
    expect(node?.markup?.arrows).toEqual([{ from: 'e2', to: 'e4', color: 'green' }]);
    
    expect(nodesOf(viewTreeFromSolution(line))[0]?.markup?.squares).toEqual([
      { square: 'd4', color: 'green' },
    ]);
  });

  it('заметки несут разметку: по ним доска рисует разметку сыгранного хода', () => {
    
    const line = lineOf(solutionFromPgn('1. e4 { [%cal Ge2e4] } e5'));

    
    const notes = lineNotes(line);

    
    expect(notes.get('e2e4')?.markup?.arrows).toEqual([{ from: 'e2', to: 'e4', color: 'green' }]);
  });

  it('разметка ответа соперника едет в узел, дерево показа и заметки', () => {
    
    
    const line = lineOf(solutionFromPgn('1. e4 e5 { [%cal Gd7d5] [%csl Gd5] }'));

    
    const node = nodesOf(line.tree)[0];
    expect(node?.markup).toBeUndefined();
    expect(node?.replyMarkup?.arrows).toEqual([{ from: 'd7', to: 'd5', color: 'green' }]);
    
    expect(nodesOf(viewTreeFromSolution(line))[1]?.markup?.squares).toEqual([
      { square: 'd5', color: 'green' },
    ]);
    
    
    expect(lineNotes(line).get('e7e5')?.markup?.arrows).toEqual([
      { from: 'd7', to: 'd5', color: 'green' },
    ]);
  });

  it('просмотр каталога несёт разметку и текст из шапки партии', () => {
    
    const line = lineOf(viewTreeFromPgn('{ начало } 1. e4 { [%csl Gd4] } e5'));

    
    const node = nodesOf(line.tree)[0];

    
    expect(node?.beforeComment).toBe('начало');
    expect(node?.markup?.squares).toEqual([{ square: 'd4', color: 'green' }]);
  });

  it('узел без детей ищется так же: дерево бывает и неполным', () => {
    
    const tree = { rootChildren: [{ id: 'x', uciMove: 'e2e4' }] };

    
    expect(solutionNodeById(tree, 'x')?.id).toBe('x');
    expect(solutionNodeById(tree, 'нет-такого')).toBeNull();
  });
});

describe('Вся главная линия плоским списком (mainlineMovesOf)', () => {
  
  const PGN = '1. e4 e5 2. Nf3';

  it('линия идёт по порядку: ход игрока, ответ соперника, следующий ход', () => {
    
    const line = lineOf(solutionFromPgn(PGN, 'w', DEFAULT_POSITION));

    
    const moves = mainlineMovesOf(line);

    
    expect(moves.map((move) => move.san)).toEqual(['e4', 'e5', 'Nf3']);
    expect(moves.map((move) => move.color)).toEqual(['w', 'b', 'w']);

    
    
    const chain = chainOf(line.tree)
      .flatMap((node) => [node.uci, node.reply])
      .filter((uci): uci is string => uci !== null);
    expect(moves.map((move) => move.uci)).toEqual(chain);
  });

  it('префикс партии в список не входит: его несёт сама история', () => {
    
    const game = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';
    const taskFen = fenAfter(
      fenAfter(fenAfter(fenAfter(DEFAULT_POSITION, 'e2e4'), 'e7e5'), 'g1f3'),
      'b8c6',
    );
    const line = lineOf(solutionFromPgn(game, 'w', taskFen));

    
    const moves = mainlineMovesOf(line);

    
    expect(moves.map((move) => move.san)).toEqual(['Bb5', 'a6']);
    expect(line.prefix?.moves).toHaveLength(4);
  });

  it('обрыв линии обрывает список, а не падает', () => {
    
    const line: SolutionLine = {
      fen: DEFAULT_POSITION,
      tree: {
        rootChildren: [{ id: 'n0', uciMove: 'e2e4', children: [{ id: 'n1', uciMove: 'zzzz' }] }],
      },
    };

    
    const moves = mainlineMovesOf(line);

    
    expect(moves.map((move) => move.uci)).toEqual(['e2e4']);
  });
});
