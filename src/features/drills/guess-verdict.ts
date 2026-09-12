import { moveQualityOf, type MoveQualityTone } from '@/lib/move-quality';
import { MOVE_QUALITY_TONE_CLASS, moveQualityText } from '@/ui/move-quality-label';
import { STR } from '@/ui/strings';
import { GUESS_DECIDED_CP } from './constants';
import { lossOf } from './guess-rating';
import type { GuessMoveRecord } from './guess-moves';




export function moveLoss(record: GuessMoveRecord): number | null {
  return lossOf(record, 'user');
}


export function guessMoveTone(record: GuessMoveRecord): MoveQualityTone | 'muted' {
  const band = moveQualityOf(moveLoss(record));
  return band ? band.tone : 'muted';
}


export function guessToneClass(tone: MoveQualityTone | 'muted'): string {
  return tone === 'muted'
    ? 'border-border bg-surface-2/60 text-ink-muted'
    : MOVE_QUALITY_TONE_CLASS[tone];
}


export function guessMoveVerdict(record: GuessMoveRecord): string {
  const band = moveQualityOf(moveLoss(record));
  return band ? moveQualityText(band).text : STR.drills.guessVerdictNoEval;
}


export function guessMatchLabel(record: GuessMoveRecord): string | null {
  return record.same ? STR.drills.guessMatch : null;
}


export function isDecidedPosition(rootCp: number | null): boolean {
  return rootCp !== null && Math.abs(rootCp) >= GUESS_DECIDED_CP;
}
