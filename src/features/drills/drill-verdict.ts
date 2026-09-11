import { STR } from '@/ui/strings';


export type DrillVerdictTone = 'success' | 'warning' | 'danger';

export interface DrillVerdict {
  tone: DrillVerdictTone;
  text: string;
  
  className: string;
}

const TONE_CLASS: Record<DrillVerdictTone, string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
};


export function drillVerdict(score: number): DrillVerdict {
  const tone: DrillVerdictTone = score === 1 ? 'success' : score > 0 ? 'warning' : 'danger';
  const text = score === 1 ? STR.drills.correct : score > 0 ? STR.drills.partial : STR.drills.wrong;
  return { tone, text, className: TONE_CLASS[tone] };
}


export function answerScore(answer: { correct: boolean; score?: number }): number {
  return answer.score ?? (answer.correct ? 1 : 0);
}
