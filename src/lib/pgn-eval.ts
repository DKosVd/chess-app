


export type PgnEvaluation = '=' | '∞' | '⩲' | '⩱' | '±' | '∓' | '+−' | '−+';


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
