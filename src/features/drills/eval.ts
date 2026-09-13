import { formatEvaluation } from '@/lib/format-eval';
import {
  EVAL_CATEGORIES,
  EVAL_INPUT_MAX_PA,
  EVAL_MIN_SCORE,
  EVAL_SCORE_BY_DISTANCE,
  type EvalCategory,
  type EvalCategoryId,
} from './constants';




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


export function whitePaToMoverCp(pa: number, sideToMove: 'w' | 'b'): number {
  return Math.round((sideToMove === 'w' ? pa : -pa) * 100);
}


export function evalCategoryOfWhitePa(pa: number, sideToMove: 'w' | 'b'): EvalCategory {
  return evalCategoryOf(whitePaToMoverCp(pa, sideToMove));
}


export function formatEvalPa(pa: number): string {
  return formatEvaluation(whitePaToMoverCp(pa, 'w'));
}


export function clampEvalPa(pa: number): number {
  return Math.max(-EVAL_INPUT_MAX_PA, Math.min(EVAL_INPUT_MAX_PA, pa));
}


export function parseEvalInput(raw: string): number | null {
  const normalized = raw
    .trim()
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(',', '.')
    .replace(' ', '');
  if (!normalized) return null;
  
  if (!/^[+-]?\d{0,3}(\.\d{0,2})?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return clampEvalPa(value);
}
