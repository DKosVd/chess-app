import type { MoveQualityBand, MoveQualityId, MoveQualityTone } from '@/lib/move-quality';
import { STR } from '@/ui/strings';
import { VERDICT_TONE_CLASS } from '@/ui/tone';




export const MOVE_QUALITY_TONE_CLASS: Record<MoveQualityTone, string> = VERDICT_TONE_CLASS;


export function moveQualityLabel(id: MoveQualityId): string {
  return STR.quality[id];
}


export function moveQualityText(band: MoveQualityBand): { text: string; className: string } {
  return { text: moveQualityLabel(band.id), className: MOVE_QUALITY_TONE_CLASS[band.tone] };
}
