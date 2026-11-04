import { STR } from '@/ui/strings';
import { VERDICT_TONE_CLASS } from '@/ui/tone';
import type { VerdictSource } from './verdict';


export type DrillVerdictTone = 'success' | 'warning' | 'danger';

export interface DrillVerdict {
  tone: DrillVerdictTone;
  text: string;
  
  className: string;
}

const TONE_CLASS = VERDICT_TONE_CLASS;


export function drillVerdict(score: number, source?: VerdictSource): DrillVerdict {
  const tone: DrillVerdictTone = score === 1 ? 'success' : score > 0 ? 'warning' : 'danger';
  const text =
    score === 1
      ? STR.drills.correct
      : score > 0
        ? STR.drills.partial
        : source === 'unchecked'
          ? STR.drills.wrongUnchecked
          : STR.drills.wrong;
  return { tone, text, className: TONE_CLASS[tone] };
}


export function answerScore(answer: { correct: boolean; score?: number }): number {
  return answer.score ?? (answer.correct ? 1 : 0);
}
