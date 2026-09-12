import type { MoveQualityBand, MoveQualityId, MoveQualityTone } from '@/lib/move-quality';
import { STR } from '@/ui/strings';




export const MOVE_QUALITY_TONE_CLASS: Record<MoveQualityTone, string> = {
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
  danger: 'border-danger/30 bg-danger/10 text-danger',
};


export function moveQualityLabel(id: MoveQualityId): string {
  return STR.quality[id];
}


export function moveQualityText(band: MoveQualityBand): { text: string; className: string } {
  return { text: moveQualityLabel(band.id), className: MOVE_QUALITY_TONE_CLASS[band.tone] };
}
