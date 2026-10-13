import { formatEvaluation } from '@/lib/format-eval';
import { STR } from '@/ui/strings';
import {
  EVAL_CATEGORIES,
  type EvalCategory,
  type EvalCategoryId,
} from '@/features/drills/constants';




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


const CATEGORY_BY_ID = Object.fromEntries(
  EVAL_CATEGORIES.map((category) => [category.id, category]),
) as Record<EvalCategoryId, EvalCategory>;


export function evalCategoryDisplay(
  category: EvalCategory,
  sideToMove: 'w' | 'b',
): { symbol: string; rangeLabel: string } {
  const shown = sideToMove === 'w' ? category : CATEGORY_BY_ID[OPPOSITE_CATEGORY_ID[category.id]];
  return { symbol: shown.symbol, rangeLabel: shown.rangeLabel };
}


export function evalValueLabel(centipawns: number, sideToMove: 'w' | 'b'): string {
  const whitePov = sideToMove === 'w' ? centipawns : -centipawns;
  const value = formatEvaluation(whitePov);
  return `${value}`;
}
