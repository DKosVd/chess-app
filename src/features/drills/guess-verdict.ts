import { STR } from '@/ui/strings';
import type { GuessMoveRecord } from './guess-moves';



export type GuessMoveTone = 'best' | 'same' | 'good' | 'weak';


export const GUESS_TONE_CLASS: Record<GuessMoveTone, string> = {
  
  best: 'border-success/30 bg-success/10 text-success',
  
  same: 'border-warning/30 bg-warning/10 text-warning',
  
  good: 'border-primary/30 bg-primary/10 text-primary',
  
  weak: 'border-border bg-surface-2/60 text-ink-muted',
};


export function guessMoveTone(record: GuessMoveRecord): GuessMoveTone {
  if (record.same) return record.good === false ? 'same' : 'best';
  return record.good ? 'good' : 'weak';
}


export function guessMoveVerdict(record: GuessMoveRecord): string {
  if (record.good === null) return STR.drills.guessVerdictNoEval;
  if (record.same) {
    return record.good ? STR.drills.guessVerdictBest : STR.drills.guessVerdictSame;
  }
  return record.good ? STR.drills.guessVerdictGood : STR.drills.guessVerdictWeak;
}
