import { PGN_QUERY_PARAM } from '@/features/analysis/constants';
import type { MoveQualityBand } from '@/lib/move-quality';
import { compressLine, linkFits } from '@/lib/share-link';
import { ROUTES } from '@/routes';




export const REVIEW_QUALITY_BANDS: readonly MoveQualityBand[] = [
  { id: 'best', maxLossCp: 0, tone: 'success' },
  { id: 'excellent', maxLossCp: 9, tone: 'success' },
  
  
  
  { id: 'good', maxLossCp: 44, tone: 'success' },
  { id: 'inaccuracy', maxLossCp: 99, tone: 'warning' },
  { id: 'mistake', maxLossCp: 299, tone: 'danger' },
  { id: 'blunder', maxLossCp: Number.POSITIVE_INFINITY, tone: 'danger' },
];


export function gameReviewHref(pgn: string): string {
  const query = new URLSearchParams({ [PGN_QUERY_PARAM]: compressLine(pgn) });
  return `${ROUTES.gameReview}?${query.toString()}`;
}


export function gameReviewLink(pgn: string): string | null {
  if (!pgn || !linkFits(pgn)) return null;
  return gameReviewHref(pgn);
}
