

import { MATE_SCORE_CP } from './format-eval.ts';


export type PgnEvaluation = '=' | '∞' | '⩲' | '⩱' | '±' | '∓' | '+−' | '−+';


export const EVALUATION_ORDER: readonly PgnEvaluation[] = [
  '=',
  '∞',
  '⩲',
  '⩱',
  '±',
  '∓',
  '+−',
  '−+',
];


export type PgnEvalScore = number;


export function parsePgnEval(raw: string): PgnEvalScore | undefined {
  const value = raw.trim();
  if (!value) return undefined;
  
  
  const mate = /^([+-])?[#Mm](-?\d+)$/.exec(value);
  if (mate) {
    const distance = Number(mate[2]);
    if (!Number.isFinite(distance) || distance === 0) return undefined;
    const sign = distance < 0 || mate[1] === '-' ? -1 : 1;
    return sign * MATE_SCORE_CP;
  }
  
  
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(value)) return undefined;
  return Math.round(Number(value) * 100);
}


const NAG_EVALUATIONS: Record<number, PgnEvaluation> = {
  10: '=',
  13: '∞',
  14: '⩲',
  15: '⩱',
  16: '±',
  17: '∓',
  18: '+−',
  19: '−+',
};


export function nagToEvaluation(id: number): PgnEvaluation | undefined {
  return NAG_EVALUATIONS[id];
}


const EVALUATION_NAGS = Object.fromEntries(
  Object.entries(NAG_EVALUATIONS).map(([nag, evaluation]) => [evaluation, Number(nag)]),
) as Record<PgnEvaluation, number>;


export function evaluationToNag(evaluation: PgnEvaluation): number {
  return EVALUATION_NAGS[evaluation];
}
