import type { DrillKind } from '@/api/drills';
import { STR } from '@/ui/strings';
import { EVAL_DRILL_KIND } from './constants';
import type { VerdictSource } from './verdict';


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


function sourceLabels(kind: DrillKind): Record<string, string> {
  return kind === EVAL_DRILL_KIND ? STR.drills.verdictEval : STR.drills.verdict;
}


export function verdictSourceLabel(
  kind: DrillKind,
  source: VerdictSource | undefined,
): string | null {
  if (source === undefined) return null;
  return sourceLabels(kind)[source] ?? null;
}
