import { PGN_QUERY_PARAM } from '@/features/analysis/constants';
import { compressLine } from '@/lib/share-link';
import { ROUTES } from '@/routes';




export function gameReviewHref(pgn: string): string {
  const query = new URLSearchParams({ [PGN_QUERY_PARAM]: compressLine(pgn) });
  return `${ROUTES.gameReview}?${query.toString()}`;
}
