import { ROUTES } from '@/routes';




export const ANALYSIS_START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


export const FEN_QUERY_PARAM = 'fen';


export function readFenParam(search: string): string | null {
  const value = new URLSearchParams(search).get(FEN_QUERY_PARAM)?.trim();
  return value ? value : null;
}


export function analysisHref(fen: string): string {
  const query = new URLSearchParams({ [FEN_QUERY_PARAM]: fen });
  return `${ROUTES.analysis}?${query.toString()}`;
}
