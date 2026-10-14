import type { DrillColor, DrillGame, DrillItem, DrillKind } from '@/api/drills';
import { parsePgn, type PgnErrorId } from '@/lib/pgn';


export const CUSTOM_DRILL_KIND: DrillKind = 'GUESS';


export const DEFAULT_CUSTOM_COLOR: DrillColor = 'w';


export const CUSTOM_DRILL_ITEM_ID = 'custom-pgn';


export type CustomGameError = PgnErrorId | 'noMoves';


export type CustomGameResult =
  | { ok: true; item: DrillItem }
  | { ok: false; error: CustomGameError };


const HEADER_FIELDS: Record<keyof DrillGame, string> = {
  white: 'White',
  black: 'Black',
  whiteElo: 'WhiteElo',
  blackElo: 'BlackElo',
  whiteTitle: 'WhiteTitle',
  blackTitle: 'BlackTitle',
  event: 'Event',
  site: 'Site',
  eco: 'ECO',
  opening: 'Opening',
  timeControl: 'TimeControl',
  result: 'Result',
  playedOn: 'Date',
  url: 'Link',
};


function eloOf(value: string | undefined): number | null {
  const elo = Number.parseInt(value ?? '', 10);
  return Number.isFinite(elo) && elo > 0 ? elo : null;
}


function gameOf(headers: Record<string, string>): DrillGame {
  const game: DrillGame = {};
  for (const [field, header] of Object.entries(HEADER_FIELDS) as [keyof DrillGame, string][]) {
    const value = headers[header]?.trim();
    if (value && value !== '?') {
      
      
      if (field === 'whiteElo' || field === 'blackElo') game[field] = eloOf(value);
      else game[field] = value;
    }
  }
  return game;
}


export function customDrillItem(pgn: string, color: DrillColor): CustomGameResult {
  
  const parsed = parsePgn(pgn);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const { nodes, headers } = parsed.value;
  if (nodes.length === 0) return { ok: false, error: 'noMoves' };

  const startPly = color === 'w' ? 0 : 1;
  
  
  if (startPly >= nodes.length) return { ok: false, error: 'noMoves' };

  const game = gameOf(headers);
  return {
    ok: true,
    item: {
      id: CUSTOM_DRILL_ITEM_ID,
      kind: CUSTOM_DRILL_KIND,
      
      
      rating: (color === 'w' ? game.whiteElo : game.blackElo) ?? 0,
      pgn,
      startPly,
      colorToMove: color,
      game,
    },
  };
}
