import { formatEvaluation } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import { EVAL_CATEGORIES, type EvalCategory, type EvalCategoryId } from './constants';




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


const OPPOSITE_CATEGORY_ID: Record<EvalCategoryId, EvalCategoryId> = {
  losing: 'winning',
  bigOpp: 'bigEdge',
  slightOpp: 'slight',
  equal: 'equal',
  slight: 'slightOpp',
  bigEdge: 'bigOpp',
  winning: 'losing',
};


export function evalCategoryDisplay(
  category: EvalCategory,
  sideToMove: 'w' | 'b',
): { symbol: string; rangeLabel: string } {
  if (sideToMove === 'w') return { symbol: category.symbol, rangeLabel: category.rangeLabel };
  const opposite = EVAL_CATEGORIES.find((c) => c.id === OPPOSITE_CATEGORY_ID[category.id]);
  return opposite
    ? { symbol: opposite.symbol, rangeLabel: opposite.rangeLabel }
    : { symbol: category.symbol, rangeLabel: category.rangeLabel };
}


export function evalValueLabel(centipawns: number, sideToMove: 'w' | 'b'): string {
  const whitePov = sideToMove === 'w' ? centipawns : -centipawns;
  const value = formatEvaluation(whitePov);
  if (whitePov === 0) return value;
  const side = whitePov > 0 ? STR.analysis.whiteAdvantage : STR.analysis.blackAdvantage;
  return `${value} · ${side}`;
}
