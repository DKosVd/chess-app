import {
  EVAL_CATEGORIES,
  EVAL_MIN_SCORE,
  EVAL_SCORE_BY_DISTANCE,
  type EvalCategory,
  type EvalCategoryId,
} from '@/features/drills/constants';




export function evalCategoryOf(centipawns: number): EvalCategory {
  const match = EVAL_CATEGORIES.find(
    (category) => centipawns >= category.min && centipawns <= category.max,
  );
  
  return match ?? EVAL_CATEGORIES[0];
}


export function evalCategoryIndex(id: EvalCategoryId): number {
  return EVAL_CATEGORIES.findIndex((category) => category.id === id);
}


export function evalDistance(picked: EvalCategoryId, correct: EvalCategoryId): number {
  return Math.abs(evalCategoryIndex(picked) - evalCategoryIndex(correct));
}


export function evalScore(picked: EvalCategoryId, correct: EvalCategoryId): number {
  const distance = evalDistance(picked, correct);
  if (distance >= EVAL_SCORE_BY_DISTANCE.length) return EVAL_MIN_SCORE;
  return EVAL_SCORE_BY_DISTANCE[distance];
}
