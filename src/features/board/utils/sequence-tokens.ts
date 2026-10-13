import type { PgnEvalScore, PgnEvaluation } from '@/lib/pgn-eval';
import { isWhiteMovePly, moveNumberLabel, type MoveListToken } from '@/lib/move-tree';




export function historyStepId(ply: number): string {
  return `ply:${ply}`;
}


export function plyOfStepId(id: string): number {
  return Number(id.slice('ply:'.length));
}


export interface SequenceMove {
  san: string;
  uci?: string | undefined;
}


export interface SequenceNote {
  comment?: string | null;
  beforeComment?: string | null;
  
  variations?: readonly MoveListToken[];
  
  glyph?: string;
  
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
}


export function sequenceTokens(
  startFen: string,
  moves: readonly SequenceMove[],
  notes?: readonly (SequenceNote | undefined)[],
): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  moves.forEach((move, index) => {
    const ply = index + 1;
    const note = notes?.[index];
    
    
    const needsNumber = (notes?.[index - 1]?.variations?.length ?? 0) > 0;
    
    if (note?.beforeComment) {
      tokens.push({
        kind: 'comment',
        nodeId: historyStepId(ply),
        text: note.beforeComment,
        placement: 'before',
        depth: 0,
      });
    }
    
    
    
    if (index === 0 || needsNumber || isWhiteMovePly(startFen, ply)) {
      tokens.push({ kind: 'number', text: moveNumberLabel(startFen, ply) });
    }
    tokens.push({
      kind: 'move',
      nodeId: historyStepId(ply),
      san: move.san,
      ply,
      depth: 0,
      
      ...(move.uci ? { uci: move.uci } : {}),
      
      ...(note?.glyph ? { glyph: note.glyph } : {}),
      ...(note?.evaluation ? { evaluation: note.evaluation } : {}),
      ...(note?.evalCp !== undefined ? { evalCp: note.evalCp } : {}),
    });
    if (note?.comment) {
      tokens.push({
        kind: 'comment',
        nodeId: historyStepId(ply),
        text: note.comment,
        placement: 'after',
        depth: 0,
      });
    }
    
    
    
    if (note?.variations) tokens.push(...note.variations);
  });
  return tokens;
}
