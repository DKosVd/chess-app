import type { SolutionNode, SolutionTree } from '@/api/session';
import { isWhiteMovePly, moveNumberLabel, type MoveListToken } from '@/lib/move-tree';


export function solutionTokens(tree: SolutionTree, startFen: string): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  const first = tree.rootChildren[0];
  if (!first) return tokens;
  emitLine(first, tree.rootChildren, 1, 0, true);
  return tokens;

  
  function emitLine(
    start: SolutionNode,
    level: readonly SolutionNode[],
    ply: number,
    depth: number,
    needNumber: boolean,
  ): void {
    let node: SolutionNode | undefined = start;
    let currentPly = ply;
    let siblings = level;
    while (node) {
      
      if (node.beforeComment) {
        tokens.push({
          kind: 'comment',
          nodeId: node.id,
          text: node.beforeComment,
          placement: 'before',
          depth,
        });
      }
      if (needNumber || isWhiteMovePly(startFen, currentPly)) {
        tokens.push({ kind: 'number', text: moveNumberLabel(startFen, currentPly) });
      }
      tokens.push({
        kind: 'move',
        nodeId: node.id,
        san: node.san ?? node.uciMove,
        ply: currentPly,
        depth,
        
        uci: node.uciMove,
        
        
        
        ...(node.glyph ? { glyph: node.glyph } : {}),
        ...(node.evaluation ? { evaluation: node.evaluation } : {}),
        ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
      });
      
      if (node.comment) {
        tokens.push({
          kind: 'comment',
          nodeId: node.id,
          text: node.comment,
          placement: 'after',
          depth,
        });
      }
      needNumber = false;

      for (const alternative of siblings.slice(1)) {
        tokens.push({ kind: 'open' });
        const altChildren: SolutionNode[] = alternative.children ?? [];
        
        
        emitLine(alternative, altChildren, currentPly, depth + 1, true);
        tokens.push({ kind: 'close' });
        needNumber = true;
      }

      const children: SolutionNode[] = node.children ?? [];
      node = children[0];
      siblings = children;
      currentPly += 1;
    }
  }
}
