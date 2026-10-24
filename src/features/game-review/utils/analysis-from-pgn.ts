import type { EngineEval, EngineScore } from '@/features/engine/utils/engine-client';
import { calcAccuracy } from './accuracy';
import { MOVE_LABEL_ORDER, type MoveLabel } from './classification';
import { classificationLabel } from './classification-label';
import type { ReviewAnalysis, ReviewMoveResult } from './classify-game';
import { countLabels } from './label-counts';
import type { ReviewGame, ReviewPly } from './review-game';




const EVAL_TAG_RE = /\[%eval\s+([^\]]+)\]/;


const LABELS_LONGEST_FIRST: readonly MoveLabel[] = [...MOVE_LABEL_ORDER].sort(
  (a, b) => classificationLabel(b).length - classificationLabel(a).length,
);


function turnAfter(ply: ReviewPly): 'w' | 'b' {
  return ply.after.split(' ')[1] === 'b' ? 'b' : 'w';
}


function scoreOf(raw: string, turn: 'w' | 'b'): EngineScore | null {
  const value = raw.trim();
  if (!value) return null;

  const mate = /^([+-])?[#Mm](-?\d+)$/.exec(value);
  if (mate) {
    const distance = Number(mate[2]);
    if (!Number.isFinite(distance) || distance === 0) return null;
    return { kind: 'mate', value: distance };
  }

  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value)) return null;
  const whites = Math.round(Number(value) * 100);
  return { kind: 'cp', value: turn === 'w' ? whites : -whites };
}


function evalOf(ply: ReviewPly): EngineEval | null {
  
  const raw = ply.evalTag ?? (ply.comment ? EVAL_TAG_RE.exec(ply.comment)?.[1] : undefined);
  if (!raw) return null;
  const score = scoreOf(raw, turnAfter(ply));
  if (!score) return null;
  return { score, depth: 0, pv: [], lines: [], complete: true };
}


function labelOf(comment: string | undefined): MoveLabel | null {
  if (!comment) return null;
  return LABELS_LONGEST_FIRST.find((label) => comment.includes(classificationLabel(label))) ?? null;
}


function hintOf(comment: string | undefined): string {
  return comment ? comment.replace(EVAL_TAG_RE, ' ').replace(/\s+/g, ' ').trim() : '';
}


function accuracyOf(moves: readonly ReviewMoveResult[]): ReviewAnalysis['accuracy'] {
  const white: MoveLabel[] = [];
  const black: MoveLabel[] = [];
  moves.forEach((move, index) => {
    if (!move.label) return;
    (index % 2 === 0 ? white : black).push(move.label);
  });
  return { white: calcAccuracy(white), black: calcAccuracy(black) };
}


export function analysisFromAnnotatedPgn(game: ReviewGame): ReviewAnalysis | null {
  const moves: ReviewMoveResult[] = game.plies.map((ply) => {
    const label = labelOf(ply.comment);
    return { label, lossCp: 0, hint: hintOf(ply.comment) };
  });
  if (!moves.some((move) => move.label !== null)) return null;

  
  const evaluations: (EngineEval | null)[] = [null, ...game.plies.map((ply) => evalOf(ply))];

  return {
    evaluations,
    moves,
    accuracy: accuracyOf(moves),
    counts: countLabels(moves),
  };
}
