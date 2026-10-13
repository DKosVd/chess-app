import { viewTreeFromPgn, type SolutionLine } from '@/features/board/utils/solution';
import { CATALOG_PGN_MAX_CHARS } from '@/features/catalog/constants';
import { withStartTag } from './course-line';


export function treeLine(source: { pgn?: string | null; fen: string }): SolutionLine | null {
  const pgn = source.pgn?.trim();
  if (!pgn) return null;
  
  if (pgn.length > CATALOG_PGN_MAX_CHARS) return null;
  return viewTreeFromPgn(withStartTag(pgn, source.fen));
}
