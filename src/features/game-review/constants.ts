import { PGN_QUERY_PARAM } from '@/features/analysis/constants';
import type { AccessPlan } from '@/features/access/utils/access';
import type { MoveQualityBand } from '@/lib/move-quality';
import { compressLine, linkFits } from '@/lib/share-link';
import { ROUTES } from '@/routes';


export const ANALYSIS_ID_PARAM = 'id';


export function readAnalysisIdParam(search: string): string | null {
  const value = new URLSearchParams(search).get(ANALYSIS_ID_PARAM)?.trim();
  return value ? value : null;
}


export function reviewAnalysisHref(query?: { pgn?: string; id?: string }): string {
  if (!query) return ROUTES.gameReviewAnalysis;
  const params = new URLSearchParams(
    query.pgn !== undefined
      ? { [PGN_QUERY_PARAM]: query.pgn }
      : { [ANALYSIS_ID_PARAM]: query.id ?? '' },
  );
  return `${ROUTES.gameReviewAnalysis}?${params.toString()}`;
}


export const HISTORY_LIMIT_FREE = 10;
export const HISTORY_LIMIT_PAID = 100;


export function historyLimitOf(plan: AccessPlan): number {
  return plan.isFree ? HISTORY_LIMIT_FREE : HISTORY_LIMIT_PAID;
}




export const REVIEW_QUALITY_BANDS: readonly MoveQualityBand[] = [
  { id: 'best', maxLossCp: 0, tone: 'success' },
  { id: 'excellent', maxLossCp: 9, tone: 'success' },
  
  
  
  { id: 'good', maxLossCp: 44, tone: 'success' },
  { id: 'inaccuracy', maxLossCp: 99, tone: 'warning' },
  { id: 'mistake', maxLossCp: 299, tone: 'danger' },
  { id: 'blunder', maxLossCp: Number.POSITIVE_INFINITY, tone: 'danger' },
];


export function gameReviewHref(pgn: string): string {
  return reviewAnalysisHref({ pgn: compressLine(pgn) });
}


export function gameReviewLink(pgn: string): string | null {
  if (!pgn || !linkFits(pgn)) return null;
  return gameReviewHref(pgn);
}
