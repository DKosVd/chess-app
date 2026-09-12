import { STR } from '@/ui/strings';
import { GUESS_LOSS_BAD_CP, GUESS_LOSS_GOOD_CP } from './constants';
import { lossOf } from './guess-rating';
import type { GuessMoveRecord } from './guess-moves';



export type GuessMoveTone = 'success' | 'warning' | 'danger' | 'muted';


export const GUESS_TONE_CLASS: Record<GuessMoveTone, string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  muted: 'border-border bg-surface-2/60 text-ink-muted',
};


export function moveLoss(record: GuessMoveRecord): number | null {
  return lossOf(record, 'user');
}


export function guessMoveTone(record: GuessMoveRecord): GuessMoveTone {
  const loss = moveLoss(record);
  if (loss === null) return 'muted';
  if (loss <= GUESS_LOSS_GOOD_CP) return 'success';
  return loss <= GUESS_LOSS_BAD_CP ? 'warning' : 'danger';
}


export function guessMoveVerdict(record: GuessMoveRecord): string {
  const loss = moveLoss(record);
  if (loss === null) return STR.drills.guessVerdictNoEval;
  if (loss <= GUESS_LOSS_GOOD_CP) return STR.drills.guessVerdictGood;
  return loss <= GUESS_LOSS_BAD_CP
    ? STR.drills.guessVerdictInaccuracy
    : STR.drills.guessVerdictBlunder;
}


export function guessMatchLabel(record: GuessMoveRecord): string | null {
  if (!record.same) return null;
  return moveLoss(record) === 0 ? STR.drills.guessVerdictBest : STR.drills.guessVerdictSame;
}
