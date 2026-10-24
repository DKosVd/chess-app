import type { EngineScore } from '@/features/engine/utils/engine-client';
import type { ReviewAnalysis } from './classify-game';
import { classificationLabel } from './classification-label';
import type { AnalysisDepth } from './depth';
import type { ReviewGame } from './review-game';




function evalTag(score: EngineScore | null, turn: 'w' | 'b'): string | null {
  if (!score) return null;
  if (score.kind === 'mate') {
    const moves = Math.abs(score.value);
    return score.value > 0 ? `#${moves}` : `#-${moves}`;
  }
  const whites = turn === 'w' ? score.value : -score.value;
  return (whites / 100).toFixed(2);
}


function clockOf(fen: string): { turn: 'w' | 'b'; number: number } {
  const parts = fen.split(' ');
  const turn = parts[1] === 'b' ? 'b' : 'w';
  const number = Number(parts[5]);
  return { turn, number: Number.isFinite(number) && number > 0 ? number : 1 };
}


function headerLine(game: ReviewGame, tag: string, fallback: string): string {
  const value = game.headers[tag]?.trim();
  return `[${tag} "${value && value.length > 0 ? value : fallback}"]`;
}

export function annotatedPgn(
  game: ReviewGame,
  analysis: ReviewAnalysis,
  
  depth: AnalysisDepth,
): string {
  const headers = ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result'].map((tag) =>
    headerLine(game, tag, tag === 'Result' ? '*' : '?'),
  );
  
  headers.push(`[Depth "${depth}"]`);
  const start = clockOf(game.startFen);
  let turn = start.turn;
  let number = start.number;
  const parts: string[] = [];

  game.plies.forEach((ply, index) => {
    
    
    const prefix = turn === 'w' ? `${number}.` : `${number}...`;
    
    
    const after = analysis.evaluations[index + 1] ?? null;
    const tag = evalTag(after?.score ?? null, clockOf(ply.after).turn);
    const label = analysis.moves[index]?.label ?? null;
    const comments = [
      tag === null ? null : `[%eval ${tag}]`,
      label === null ? null : classificationLabel(label),
    ].filter((item): item is string => item !== null);

    parts.push(`${prefix} ${ply.san}${comments.length > 0 ? ` { ${comments.join(' ')} }` : ''}`);

    if (turn === 'b') number += 1;
    turn = turn === 'w' ? 'b' : 'w';
  });

  const result = game.headers.Result?.trim() || '*';
  const movetext = parts.length > 0 ? `${parts.join(' ')} ${result}` : result;
  return `${headers.join('\n')}\n\n${movetext}\n`;
}
