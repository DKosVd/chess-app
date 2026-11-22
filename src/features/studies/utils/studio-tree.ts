import type { StudyNode, StudyTree } from '@/api/studies';
import type { SolutionNode, SolutionTree } from '@/api/session';
import { viewTreeFromPgn } from '@/features/board/utils/solution';
import { parsePgn, type PgnMove } from '@/lib/pgn';


export function studioTreeToSolution(tree: StudyTree): SolutionTree {
  const level = (nodes: readonly StudyNode[], parentId: string): SolutionNode[] =>
    nodes.map((node, index) => {
      const id = `${parentId}.${index}`;
      return {
        id,
        uciMove: node.uci ?? '',
        san: node.san ?? null,
        comment: node.comment ?? null,
        children: level(node.children, id),
      };
    });

  return { rootChildren: level(tree.root.children, 's') };
}


export type PgnPreview =
  | { ok: true; tree: SolutionTree; startFen: string; moves: number }
  | { ok: false; error: 'empty' | 'invalid' | 'multiple' };

function countMoves(nodes: readonly PgnMove[]): number {
  let total = 0;
  for (const node of nodes) {
    total += 1;
    for (const variation of node.variations) {
      total += countMoves(variation);
    }
  }
  return total;
}


export function pgnPreview(pgn: string): PgnPreview {
  if (!pgn.trim()) return { ok: false, error: 'empty' };
  const parsed = parsePgn(pgn);
  if (!parsed.ok) return { ok: false, error: 'invalid' };
  if (parsed.value.games > 1) return { ok: false, error: 'multiple' };
  if (parsed.value.nodes.length === 0) return { ok: false, error: 'invalid' };
  const line = viewTreeFromPgn(pgn);
  if (!line) return { ok: false, error: 'invalid' };
  return {
    ok: true,
    tree: line.tree,
    startFen: line.fen,
    moves: countMoves(parsed.value.nodes),
  };
}
