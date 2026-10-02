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


export const CLASSIFICATION_BADGE_CLASS: Record<MoveLabel, string> = {
  brilliant: 'bg-label-brilliant',
  great: 'bg-label-great',
  best: 'bg-label-best',
  excellent: 'bg-label-excellent',
  good: 'bg-label-good',
  inaccuracy: 'bg-label-inaccuracy',
  mistake: 'bg-label-mistake',
  miss: 'bg-label-miss',
  blunder: 'bg-label-blunder',
};


export const CLASSIFICATION_BORDER_CLASS: Record<MoveLabel, string> = {
  brilliant: 'border-label-brilliant',
  great: 'border-label-great',
  best: 'border-label-best',
  excellent: 'border-label-excellent',
  good: 'border-label-good',
  inaccuracy: 'border-label-inaccuracy',
  mistake: 'border-label-mistake',
  miss: 'border-label-miss',
  blunder: 'border-label-blunder',
};


export function classificationLabel(label: MoveLabel): string {
  return STR.classification[label];
}


export function classificationSymbol(label: MoveLabel): string {
  return STR.classificationShort[label];
}
