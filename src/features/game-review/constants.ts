import { PGN_QUERY_PARAM } from '@/features/analysis/constants';
import { compressLine, linkFits } from '@/lib/share-link';
import { ROUTES } from '@/routes';




export function gameReviewHref(pgn: string): string {
  const query = new URLSearchParams({ [PGN_QUERY_PARAM]: compressLine(pgn) });
  return `${ROUTES.gameReview}?${query.toString()}`;
}


export function gameReviewLink(pgn: string): string | null {
  if (!pgn || !linkFits(pgn)) return null;
  return gameReviewHref(pgn);
}
