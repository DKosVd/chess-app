import { play } from '@/features/board/utils/chess-utils';
import type { EngineScore } from '@/features/engine/utils/engine-client';
import { whitePovCp } from '@/lib/eval-score';
import { STR } from '@/ui/strings';




export function sanLine(fen: string, uciMoves: string[], maxPlies = 5): string {
  const san: string[] = [];
  let current = fen;
  for (const uci of uciMoves) {
    const played = play(current, uci);
    if (!played) break;
    san.push(played.san);
    current = played.fen;
    if (san.length >= maxPlies) break;
  }
  return san.join(' ');
}


export function describeScore(score: EngineScore, turn: 'w' | 'b'): string {
  if (score.kind === 'mate') {
    const whiteMates = score.value > 0 ? turn === 'w' : turn === 'b';
    const side = whiteMates ? STR.analysis.whiteAdvantage : STR.analysis.blackAdvantage;
    return `${STR.analysis.mateIn} ${Math.abs(score.value)} · ${side}`;
  }
  const whitePov = turn === 'w' ? score.value : -score.value;
  if (whitePov === 0) return STR.analysis.equal;
  const pawns = (Math.abs(whitePov) / 100).toFixed(1);
  const side = whitePov > 0 ? STR.analysis.whiteAdvantage : STR.analysis.blackAdvantage;
  return `${whitePov > 0 ? '+' : '−'}${pawns} · ${side}`;
}


export function evalBarLabel(score: EngineScore | null, turn: 'w' | 'b'): string {
  if (!score) return STR.analysisEngine.noScore;
  return describeScore(score, turn);
}


export function formatLineScore(score: EngineScore | null, turn: 'w' | 'b'): string {
  if (!score) return STR.analysisEngine.noScoreShort;
  if (score.kind === 'mate') {
    const forWhite = score.value > 0 ? turn === 'w' : turn === 'b';
    return `${forWhite ? '+' : '−'}M${Math.abs(score.value)}`;
  }
  const pawns = (whitePovCp(score, turn) ?? 0) / 100;
  if (pawns > 0) return `+${pawns.toFixed(2)}`;
  if (pawns < 0) return `−${Math.abs(pawns).toFixed(2)}`;
  return '0.00';
}
