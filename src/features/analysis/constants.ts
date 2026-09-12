import { DEFAULT_POSITION } from 'chess.js';
import { normalizeFen } from '@/features/board/chess-utils';
import { ARROW_COLORS } from '@/features/board/constants';
import { parsePgn } from '@/lib/pgn';
import { ROUTES } from '@/routes';




export const ANALYSIS_LINE_COLORS = [
  ARROW_COLORS.success,
  ARROW_COLORS.info,
  ARROW_COLORS.ink,
  ARROW_COLORS.primary,
  ARROW_COLORS.danger,
] as const;


export function analysisLineColor(multipv: number): string {
  return ANALYSIS_LINE_COLORS[multipv - 1] ?? ANALYSIS_LINE_COLORS[0];
}


export const ANALYSIS_START_FEN = DEFAULT_POSITION;


export const FEN_QUERY_PARAM = 'fen';


export const PGN_QUERY_PARAM = 'pgn';

function readParam(search: string, name: string): string | null {
  const value = new URLSearchParams(search).get(name)?.trim();
  return value ? value : null;
}


export function readFenParam(search: string): string | null {
  return readParam(search, FEN_QUERY_PARAM);
}


export function readPgnParam(search: string): string | null {
  return readParam(search, PGN_QUERY_PARAM);
}


export function fenHref(fen: string): string {
  const query = new URLSearchParams({ [FEN_QUERY_PARAM]: fen });
  return `${ROUTES.analysis}?${query.toString()}`;
}


export function pgnHref(pgn: string): string {
  const query = new URLSearchParams({ [PGN_QUERY_PARAM]: pgn });
  return `${ROUTES.analysis}?${query.toString()}`;
}


export interface AnalysisInitial {
  startFen: string;
  moves: string[];
}


export function readInitialPosition(search: string): AnalysisInitial {
  const pgnText = readPgnParam(search);
  if (pgnText) {
    const parsed = parsePgn(pgnText);
    if (parsed.ok) {
      return {
        startFen: normalizeFen(parsed.value.startFen) ?? ANALYSIS_START_FEN,
        moves: parsed.value.moves,
      };
    }
  }

  const fenText = readFenParam(search);
  const fen = fenText ? normalizeFen(fenText) : null;
  return { startFen: fen ?? ANALYSIS_START_FEN, moves: [] };
}
