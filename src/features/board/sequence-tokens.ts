import { isWhiteMovePly, moveNumberLabel, type MoveListToken } from '@/lib/move-tree';




export function historyStepId(ply: number): string {
  return `ply:${ply}`;
}


export function plyOfStepId(id: string): number {
  return Number(id.slice('ply:'.length));
}


export function sequenceTokens(startFen: string, sans: readonly string[]): MoveListToken[] {
  const tokens: MoveListToken[] = [];
  sans.forEach((san, index) => {
    const ply = index + 1;
    
    
    if (index === 0 || isWhiteMovePly(startFen, ply)) {
      tokens.push({ kind: 'number', text: moveNumberLabel(startFen, ply) });
    }
    tokens.push({ kind: 'move', nodeId: historyStepId(ply), san, ply, depth: 0 });
  });
  return tokens;
}
