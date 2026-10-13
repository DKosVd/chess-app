import { describe, expect, it } from 'vitest';
import type { SolutionNode } from '@/api/session';
import { viewTreeFromPgn } from '@/features/board/utils/solution';
import { moveListTokens } from '@/lib/move-tree';
import { parsePgn, treeFromPgnNodes } from '@/lib/pgn';
import { moveRows, type MoveRow, type MoveRowStep } from '@/features/board/utils/move-rows';
import { solutionTokens } from '@/features/board/utils/solution-tokens';




function viewerRows(pgn: string): MoveRow[] {
  const line = viewTreeFromPgn(pgn);
  if (!line) throw new Error('Линия не собралась');
  return moveRows(solutionTokens(line.tree, line.fen));
}


function analysisRows(pgn: string): MoveRow[] {
  const parsed = parsePgn(pgn);
  if (!parsed.ok) throw new Error(`PGN не разобрался: ${parsed.error}`);
  return moveRows(moveListTokens(treeFromPgnNodes(parsed.value.startFen, parsed.value.nodes)));
}


function moveText(step: MoveRowStep | undefined): string | undefined {
  if (!step) return undefined;
  const evaluation = step.evaluation ? ` ${step.evaluation}` : '';
  return `${step.san}${step.glyph ?? ''}${evaluation}`;
}


function asText(rows: MoveRow[]): string[] {
  return rows.flatMap((row) => {
    const moves = [moveText(row.white), moveText(row.black)].filter(Boolean).join(' ');
    const line = `${row.open ? '(' : ''}${row.number} ${moves}${row.close ? ')' : ''}`.trim();
    
    
    return [line, ...row.notes.map((note) => `${note.placement}: ${note.text}`)];
  });
}

describe('Список ходов просмотра', () => {
  it('даёт те же строки, что список разбора: пары, вариации, линия чёрных', () => {
    const lines = [
      '1. e4 e5 2. Nf3 Nc6',
      '1. e4 e5 2. Nf3 (2. Bc4 Nc6) Nc6',
      '1. e4 (1. d4 d5 2. c4 e6) 1... e5 2. Nf3',
      '[FEN "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1"]\n1... Nc6 2. Nf3',
      
      '{ разбор } 1. e4 { захват центра } e5 2. Nf3 { развиваемся } (2. Bc4 { итальянец })',
      
      
      '1. e4 $1 e5 2. Nf3?! (2. Bc4 $6 Nc6) Nc6 $2',
      
      '1. e4 $14 e5 $15 2. Nf3 $16 (2. Bc4 $17 Nc6) Nc6 $10',
    ];

    for (const pgn of lines) {
      expect(asText(viewerRows(pgn))).toEqual(asText(analysisRows(pgn)));
    }
  });

  it('узлы дерева просмотра остаются целями перехода: id ходов — из дерева', () => {
    const line = viewTreeFromPgn('1. e4 e5 2. Nf3');
    if (!line) throw new Error('Линия не собралась');
    const tokens = solutionTokens(line.tree, line.fen).filter((token) => token.kind === 'move');

    
    const ids = new Set<string>();
    const walk = (nodes: readonly SolutionNode[]): void => {
      for (const node of nodes) {
        ids.add(node.id);
        walk(node.children ?? []);
      }
    };
    walk(line.tree.rootChildren);

    expect(tokens).toHaveLength(3);
    for (const token of tokens) expect(ids.has(token.nodeId)).toBe(true);
  });

  it('токены ходов несут координаты: по ним список печатает полную запись', () => {
    
    const line = viewTreeFromPgn('1. e4 e5 2. Nf3 (2. Bc4 Nc6)');
    if (!line) throw new Error('Линия не собралась');

    
    const moves = solutionTokens(line.tree, line.fen).filter((token) => token.kind === 'move');

    
    expect(moves.map((move) => move.uci)).toEqual(['e2e4', 'e7e5', 'g1f3', 'f1c4', 'b8c6']);
  });

  it('пустое дерево — пустой список', () => {
    expect(solutionTokens({ rootChildren: [] }, 'start')).toEqual([]);
  });
});
