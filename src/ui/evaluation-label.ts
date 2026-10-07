import type { PgnEvaluation } from '@/lib/pgn-eval';
import { STR } from '@/ui/strings';


const EVALUATION_KEYS: Record<PgnEvaluation, keyof typeof STR.evaluation> = {
  '=': 'equal',
  '∞': 'unclear',
  '⩲': 'whiteSlight',
  '⩱': 'blackSlight',
  '±': 'whiteModerate',
  '∓': 'blackModerate',
  '+−': 'whiteDecisive',
  '−+': 'blackDecisive',
};


export function evaluationLabel(evaluation: PgnEvaluation): string {
  return STR.evaluation[EVALUATION_KEYS[evaluation]];
}
