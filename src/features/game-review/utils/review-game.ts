import { DEFAULT_POSITION } from 'chess.js';
import type { SolutionNode, SolutionTree } from '@/api/session';
import { parsePgn, type PgnErrorId } from '@/lib/pgn';
import { decompressLine } from '@/lib/share-link';




export interface ReviewPly {
  san: string;
  uci: string;
  
  before: string;
  
  after: string;
  
  comment?: string;
  
  evalCp?: number;
  
  evalTag?: string;
}


export interface ReviewGame {
  
  key: string;
  
  startFen: string;
  
  tree: SolutionTree;
  
  plies: ReviewPly[];
  
  headers: Record<string, string>;
  
  games: number;
  
  hasVariations: boolean;
}


export interface ReviewImport {
  game: ReviewGame | null;
  
  text: string;
  error: PgnErrorId | null;
}


export const EMPTY_REVIEW_GAME: ReviewGame = {
  key: 'empty',
  startFen: DEFAULT_POSITION,
  tree: { rootChildren: [] },
  plies: [],
  headers: {},
  games: 0,
  hasVariations: false,
};


function reviewKey(startFen: string, plies: readonly ReviewPly[]): string {
  const last = plies[plies.length - 1];
  return `${startFen}|${plies.length}|${last.uci}`;
}


function linearTree(plies: readonly ReviewPly[]): SolutionTree {
  const nodes: SolutionNode[] = plies.map((ply, index) => ({
    id: `p${index + 1}`,
    uciMove: ply.uci,
    san: ply.san,
  }));
  for (let index = 0; index < nodes.length - 1; index += 1) {
    nodes[index].children = [nodes[index + 1]];
  }
  return { rootChildren: [nodes[0]] };
}


export function importReviewGame(pgn: string): ReviewImport {
  const text = pgn.trim();
  if (!text) return { game: null, text: pgn, error: 'empty' };

  const parsed = parsePgn(text);
  if (!parsed.ok) return { game: null, text: pgn, error: parsed.error };

  
  
  const plies: ReviewPly[] = parsed.value.nodes.map((node) => ({
    san: node.san,
    uci: node.uci,
    before: node.before,
    after: node.after,
    
    
    ...(node.comment ? { comment: node.comment } : {}),
    ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
    ...(node.evalTag !== undefined ? { evalTag: node.evalTag } : {}),
  }));
  if (plies.length === 0) return { game: null, text, error: 'empty' };

  return {
    game: {
      key: reviewKey(parsed.value.startFen, plies),
      startFen: parsed.value.startFen,
      tree: linearTree(plies),
      plies,
      headers: parsed.value.headers,
      games: parsed.value.games,
      hasVariations: parsed.value.hasVariations,
    },
    text,
    error: null,
  };
}


export function pgnSnippet(text: string, limit = 48): string | null {
  const movetext = text
    .split('\n')
    .filter((line) => !line.trim().startsWith('['))
    .join(' ')
    .replace(/\s+/gu, ' ')
    .trim();
  if (!movetext) return null;
  if (movetext.length <= limit) return movetext;
  
  const cut = movetext.slice(0, limit);
  const boundary = cut.lastIndexOf(' ');
  return `${(boundary > 0 ? cut.slice(0, boundary) : cut).trimEnd()} …`;
}


export function importReviewParam(value: string | null): ReviewImport | null {
  if (!value) return null;
  const decompressed = decompressLine(value);
  const packed = decompressed ? importReviewGame(decompressed) : null;
  if (packed?.game) return packed;

  const raw = importReviewGame(value);
  if (raw.game) return raw;

  return packed && packed.error !== 'empty' ? packed : raw;
}
