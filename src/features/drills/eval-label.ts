import { formatEvaluation } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import type { EvalCategory } from './constants';




export function capitalizeFirst(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}


export function evalCategoryLabel(category: EvalCategory, sideToMove: 'w' | 'b'): string {
  const phrase = STR.drills.evalPhrases[category.degree];
  if (category.side === 'equal') return phrase;
  const better: 'w' | 'b' = category.side === 'mover' ? sideToMove : sideToMove === 'w' ? 'b' : 'w';
  const side = better === 'w' ? STR.drills.sideWhite : STR.drills.sideBlack;
  return `${phrase} ${side}`;
}


export function evalValueLabel(centipawns: number, sideToMove: 'w' | 'b'): string {
  const whitePov = sideToMove === 'w' ? centipawns : -centipawns;
  const value = formatEvaluation(whitePov);
  if (whitePov === 0) return value;
  const side = whitePov > 0 ? STR.analysis.whiteAdvantage : STR.analysis.blackAdvantage;
  return `${value} · ${side}`;
}
