import type { CourseVariation } from '@/api/catalog';
import { turnOf, normalizeFen, type Side } from '@/features/board/utils/chess-utils';
import { parsePgn } from '@/lib/pgn';
import type { PgnEvalScore, PgnEvaluation } from '@/lib/pgn-eval';
import type { PgnMarkup } from '@/lib/pgn-markup';
import { CATALOG_PGN_MAX_CHARS } from '@/features/catalog/constants';


export interface CoursePly {
  san: string;
  uci: string;
  
  key: boolean;
  
  comment?: string;
  beforeComment?: string;
  glyph?: string;
  evaluation?: PgnEvaluation;
  
  evalCp?: PgnEvalScore;
  
  markup?: PgnMarkup;
  
  alternatives?: string[];
}

export interface CourseLine {
  
  fen: string;
  
  side: Side;
  plies: CoursePly[];
}


export function withStartTag(pgn: string, fen: string | null | undefined): string {
  const explicit = fen ? normalizeFen(fen) : null;
  if (!explicit || /\[FEN\s+"/.test(pgn)) return pgn;
  return `[FEN "${explicit}"]\n\n${pgn}`;
}


const PGN_TAG_LINE = /^\s*\[[^\]]*\]\s*$/gm;

const PGN_COMMENT = /\{[^}]*\}/g;


export function lineText(pgn: string): string {
  return pgn.replace(PGN_TAG_LINE, '').replace(PGN_COMMENT, ' ').replace(/\s+/g, ' ').trim();
}


export function traineeSide(courseColor: string, startFen: string): Side {
  const color = courseColor.toUpperCase();
  if (color === 'BLACK') return 'b';
  if (color === 'WHITE') return 'w';
  return turnOf(startFen);
}

export function courseLine(
  variation: Pick<CourseVariation, 'pgn' | 'fen'>,
  courseColor: string,
): CourseLine | null {
  const pgn = variation.pgn?.trim();
  if (!pgn) return null;
  
  if (pgn.length > CATALOG_PGN_MAX_CHARS) return null;

  const parsed = parsePgn(withStartTag(pgn, variation.fen));
  if (!parsed.ok) return null;

  const { startFen, nodes } = parsed.value;
  const side = traineeSide(courseColor, startFen);
  const plies: CoursePly[] = nodes.map((node) => {
    
    const alternatives = node.variations
      .flatMap((variation) => variation.slice(0, 1).map((move) => move.uci))
      .filter((uci) => uci !== node.uci);
    return {
      san: node.san,
      uci: node.uci,
      
      key: turnOf(node.before) === side,
      
      
      ...(node.comment ? { comment: node.comment } : {}),
      ...(node.beforeComment ? { beforeComment: node.beforeComment } : {}),
      ...(node.glyph ? { glyph: node.glyph } : {}),
      ...(node.evaluation ? { evaluation: node.evaluation } : {}),
      ...(node.evalCp !== undefined ? { evalCp: node.evalCp } : {}),
      ...(node.markup ? { markup: node.markup } : {}),
      ...(alternatives.length > 0 ? { alternatives } : {}),
    };
  });

  return plies.length > 0 ? { fen: startFen, side, plies } : null;
}
