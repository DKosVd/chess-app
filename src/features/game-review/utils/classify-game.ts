import { Chess } from 'chess.js';
import { uciToSan } from '@/features/board/utils/chess-utils';
import { sameUciMove } from '@/features/board/utils/solution';
import type { EngineEval } from '@/features/engine/utils/engine-client';
import { calcAccuracy } from './accuracy';
import { classifyMove, type MoveLabel } from './classification';
import { buildMoveHint } from './hints';
import { countLabels, type LabelCounts } from './label-counts';
import type { ReviewGame, ReviewPly } from './review-game';
import { isSacrifice } from './tactics';




export interface ReviewMoveResult {
  
  label: MoveLabel | null;
  
  lossCp: number;
  
  hint: string;
}


export interface ReviewAccuracy {
  white: number | null;
  black: number | null;
}


export interface ReviewAnalysis {
  
  evaluations: (EngineEval | null)[];
  
  moves: ReviewMoveResult[];
  accuracy: ReviewAccuracy;
  
  counts: LabelCounts;
}


export interface ReviewProgress {
  done: number;
  total: number;
}


export type ReviewAnalyzer = (fen: string) => Promise<EngineEval | null>;


export function reviewPositions(game: ReviewGame): string[] {
  return [game.plies[0].before, ...game.plies.map((ply) => ply.after)];
}

 function classifyPly(
  ply: ReviewPly,
  number: number,
  fenBefore: string,
  before: EngineEval,
  after: EngineEval,
): ReviewMoveResult {
  
  
  const chess = new Chess(fenBefore);
  const move = new Chess(fenBefore).move(ply.san);
  const bestUci = before.pv[0] ?? null;
  const sacrifice = isSacrifice(chess, move);

  const verdict = classifyMove({
    scoreBefore: before.score,
    scoreAfter: after.score,
    isSacrifice: sacrifice,
    isPromotion: Boolean(move?.promotion),
    isBestMove: bestUci !== null && sameUciMove(ply.uci, bestUci),
  });
  if (!verdict) return { label: null, lossCp: 0, hint: '' };

  return {
    label: verdict.label,
    lossCp: verdict.lossCp,
    hint: buildMoveHint({
      fenBefore,
      fenAfter: ply.after,
      move,
      
      ply: number,
      label: verdict.label,
      isSacrifice: sacrifice,
      bestMoveSan: bestUci === null ? null : uciToSan(fenBefore, bestUci),
    }),
  };
}


function accuracyOf(moves: readonly ReviewMoveResult[]): ReviewAccuracy {
  const white: MoveLabel[] = [];
  const black: MoveLabel[] = [];
  moves.forEach((move, index) => {
    if (!move.label) return;
    (index % 2 === 0 ? white : black).push(move.label);
  });
  return { white: calcAccuracy(white), black: calcAccuracy(black) };
}


export async function analyzeReviewGame(
  game: ReviewGame,
  analyze: ReviewAnalyzer,
  onProgress?: (progress: ReviewProgress) => void,
  
  signal?: AbortSignal,
): Promise<ReviewAnalysis> {
  const positions = reviewPositions(game);
  const evaluations: (EngineEval | null)[] = [];

  for (const [index, fen] of positions.entries()) {
    evaluations.push(await analyze(fen));
    onProgress?.({ done: index + 1, total: positions.length });
    if (signal?.aborted) break;
  }

  const moves = game.plies.map((ply, index) => {
    const before = evaluations[index];
    const after = evaluations[index + 1];
    
    
    if (!before?.complete || !after?.complete) return { label: null, lossCp: 0, hint: '' };
    return classifyPly(ply, index + 1, positions[index], before, after);
  });

  return { evaluations, moves, accuracy: accuracyOf(moves), counts: countLabels(moves) };
}
