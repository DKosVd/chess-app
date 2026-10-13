import { DEFAULT_POSITION } from 'chess.js';
import { normalizeFen, orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { ARROW_COLORS } from '@/features/board/constants';
import {
  ROOT_NODE_ID,
  createMoveTree,
  mainlineEndId,
  nodePath,
  type MoveTree,
} from '@/lib/move-tree';
import { parsePgn, treeFromPgnNodes } from '@/lib/pgn';
import { compressLine, decompressLine } from '@/lib/share-link';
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


export const ORIENTATION_QUERY_PARAM = 'orientation';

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


export function readOrientationParam(search: string): 'white' | 'black' | null {
  const value = readParam(search, ORIENTATION_QUERY_PARAM);
  return value === 'white' || value === 'black' ? value : null;
}


export function fenHref(fen: string): string {
  const query = new URLSearchParams({ [FEN_QUERY_PARAM]: fen });
  return `${ROUTES.analysis}?${query.toString()}`;
}


export function pgnHref(pgn: string): string {
  const query = new URLSearchParams({ [PGN_QUERY_PARAM]: compressLine(pgn) });
  return `${ROUTES.analysis}?${query.toString()}`;
}


export function analysisTargetHref(target: AnalysisTarget): string {
  const query = new URLSearchParams();
  if (target.pgn) query.set(PGN_QUERY_PARAM, compressLine(target.pgn));
  query.set(FEN_QUERY_PARAM, target.fen);
  query.set(
    ORIENTATION_QUERY_PARAM,
    target.orientation ?? orientationForSide(turnOf(target.fen), false),
  );
  return `${ROUTES.analysis}?${query.toString()}`;
}


export function hasShareParams(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.has(FEN_QUERY_PARAM) || params.has(PGN_QUERY_PARAM);
}


export interface AnalysisInitial {
  tree: MoveTree;
  
  currentId: string;
  
  broken: boolean;
}


function pgnCandidates(pgnText: string | null): string[] {
  if (!pgnText) return [];
  const decompressed = decompressLine(pgnText);
  return decompressed && decompressed !== pgnText ? [decompressed, pgnText] : [pgnText];
}


function initialFromSources(fenText: string | null, pgnText: string | null): AnalysisInitial {
  for (const text of pgnCandidates(pgnText)) {
    const parsed = parsePgn(text);
    if (parsed.ok) {
      const tree = treeFromPgnNodes(parsed.value.startFen, parsed.value.nodes);
      
      
      const nodeId = nodeWithFen(tree, fenText) ?? mainlineEndId(tree, ROOT_NODE_ID);
      return { tree, currentId: nodeId, broken: false };
    }
  }

  const fromFen = fenText ? normalizeFen(fenText) : null;
  
  const broken = pgnText !== null || (fenText !== null && fromFen === null);
  return { tree: createMoveTree(fromFen ?? ANALYSIS_START_FEN), currentId: ROOT_NODE_ID, broken };
}


function nodeWithFen(tree: MoveTree, fenText: string | null): string | null {
  const target = fenText ? normalizeFen(fenText) : null;
  if (!target) return null;
  
  
  const mainline = nodePath(tree, mainlineEndId(tree, ROOT_NODE_ID));
  const hit = mainline.find((node) => normalizeFen(node.after) === target);
  return hit?.id ?? null;
}


export function readInitialPosition(search: string): AnalysisInitial {
  return initialFromSources(readFenParam(search), readPgnParam(search));
}


export interface AnalysisTarget {
  fen: string;
  pgn?: string;
  
  orientation?: 'white' | 'black';
}
