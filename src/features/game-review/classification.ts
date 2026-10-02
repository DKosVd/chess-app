import type { EngineScore } from '@/features/engine/uci';
import { MOVE_QUALITY_GOOD_MAX_CP, moveQualityBand, type MoveQualityId } from '@/lib/move-quality';
import { scoreToCp } from '@/lib/eval-score';




export type MoveLabel = 'brilliant' | 'great' | MoveQualityId | 'miss';


export const MOVE_LABEL_ORDER: readonly MoveLabel[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'inaccuracy',
  'mistake',
  'miss',
  'blunder',
];


export interface MoveVerdict {
  label: MoveLabel;
  lossCp: number;
}


export const BRILLIANT_MIN_GAIN_CP = 200;


export const SACRIFICE_MAX_ADVANTAGE_CP = 300;


export const GREAT_SWING_BEFORE_CP = 75;
export const GREAT_SWING_AFTER_CP = 150;


export const MISS_WIN_BEFORE_CP = 300;
export const MISS_WIN_AFTER_CP = 100;


export const MISS_MIN_LOSS_CP = 150;

export interface ClassifyInput {
  
  scoreBefore: EngineScore | null;
  
  scoreAfter: EngineScore | null;
  
  isSacrifice: boolean;
  
  isBestMove: boolean;
}


function playerCp(score: EngineScore | null, afterMove: boolean): number | null {
  const cp = scoreToCp(score);
  if (cp === null) return null;
  return afterMove ? -cp : cp;
}


function mateForPlayer(score: EngineScore | null): boolean {
  return score?.kind === 'mate' && score.value > 0;
}


export function classifyMove(input: ClassifyInput): MoveVerdict | null {
  const before = playerCp(input.scoreBefore, false);
  const after = playerCp(input.scoreAfter, true);
  if (before === null || after === null) return null;

  const rawLoss = before - after;
  
  const loss = input.isBestMove ? Math.min(rawLoss, 0) : rawLoss;
  const gain = after - before;
  const keptLoss = Math.max(0, loss);

  
  if (
    input.isSacrifice &&
    loss <= 0 &&
    gain >= BRILLIANT_MIN_GAIN_CP &&
    before < SACRIFICE_MAX_ADVANTAGE_CP
  ) {
    return { label: 'brilliant', lossCp: keptLoss };
  }

  if (
    (input.isSacrifice && loss <= 0 && before < SACRIFICE_MAX_ADVANTAGE_CP) ||
    (loss <= MOVE_QUALITY_GOOD_MAX_CP &&
      before < GREAT_SWING_BEFORE_CP &&
      after > GREAT_SWING_AFTER_CP)
  ) {
    return { label: 'great', lossCp: keptLoss };
  }

  
  
  const lostWin = before >= MISS_WIN_BEFORE_CP && after <= MISS_WIN_AFTER_CP;
  if (
    !mateForPlayer(input.scoreAfter) &&
    loss > MISS_MIN_LOSS_CP &&
    (mateForPlayer(input.scoreBefore) || lostWin)
  ) {
    return { label: 'miss', lossCp: keptLoss };
  }

  return { label: moveQualityBand(loss).id, lossCp: keptLoss };
}
