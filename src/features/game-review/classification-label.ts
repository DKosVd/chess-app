import type { MoveLabel } from './classification';
import { STR } from '@/ui/strings';




export const CLASSIFICATION_COLOR_CLASS: Record<MoveLabel, string> = {
  brilliant: 'text-label-brilliant',
  great: 'text-label-great',
  best: 'text-label-best',
  excellent: 'text-label-excellent',
  good: 'text-label-good',
  inaccuracy: 'text-label-inaccuracy',
  mistake: 'text-label-mistake',
  miss: 'text-label-miss',
  blunder: 'text-label-blunder',
};


export function classificationLabel(label: MoveLabel): string {
  return STR.classification[label];
}


export function classificationSymbol(label: MoveLabel): string {
  return STR.classificationShort[label];
}
