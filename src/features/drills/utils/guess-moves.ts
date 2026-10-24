import { Chess } from 'chess.js';
import { turnOf } from '@/features/board/utils/chess-utils';
import type { SolutionPrefix } from '@/features/board/utils/solution';
import { MATE_SCORE_CP } from '@/lib/format-eval';
import { stripPgnAnnotations } from '@/lib/pgn';
import { GUESS_GOOD_THRESHOLD_CP } from '@/features/drills/constants';




export interface GuessPly {
  fen: string;
  uci: string;
  san: string;
}


export interface GuessCounters {
  movesPlayed: number;
  yourGoodMoves: number;
  playerGoodMoves: number;
  sameMoves: number;
}


export interface GuessMoveRecord {
  
  moveNumber: number;
  userUci: string;
  userSan: string;
  
  playerUci: string;
  playerSan: string;
  
  bestUci: string | null;
  bestSan: string | null;
  
  same: boolean;
  
  good: boolean | null;
  
  rootCp: number | null;
  userCp: number | null;
  
  beforeFen: string;
  
  linePgn: string;
  
  playerCp: number | null;
  
  partial: boolean;
  
  playerPartial: boolean;
}

export const EMPTY_GUESS_COUNTERS: GuessCounters = {
  movesPlayed: 0,
  yourGoodMoves: 0,
  playerGoodMoves: 0,
  sameMoves: 0,
};




export function buildGuessLine(pgn: string): GuessPly[] {
  const source = new Chess();
  try {
    source.loadPgn(stripPgnAnnotations(pgn));
  } catch {
    return [];
  }
  const moves = source.history({ verbose: true });

  const walk = new Chess();
  const plies: GuessPly[] = [];
  for (const move of moves) {
    plies.push({
      fen: walk.fen(),
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      san: move.san,
    });
    try {
      walk.move({ from: move.from, to: move.to, promotion: move.promotion });
    } catch {
      
      break;
    }
  }
  return plies;
}


function boardKeyOf(fen: string): string {
  return fen.replace(/\s+/g, ' ').trim().split(' ').slice(0, 4).join(' ');
}


export function startPlyOfFen(plies: readonly GuessPly[], fen: string): number | null {
  const key = boardKeyOf(fen);
  const index = plies.findIndex((ply) => boardKeyOf(ply.fen) === key);
  if (index >= 0) return index;
  
  const last = plies[plies.length - 1];
  if (!last) return null;
  const after = new Chess(last.fen);
  try {
    after.move({
      from: last.uci.slice(0, 2),
      to: last.uci.slice(2, 4),
      promotion: last.uci.slice(4, 5) || undefined,
    });
  } catch {
    return null;
  }
  return boardKeyOf(after.fen()) === key ? plies.length : null;
}


export function userPlyIndexes(plies: GuessPly[], startPly: number, color?: 'w' | 'b'): number[] {
  const from = Math.max(0, startPly);
  let start = from;
  if (color) {
    const first = plies.findIndex((ply, index) => index >= from && turnOf(ply.fen) === color);
    start = first < 0 ? plies.length : first;
  }
  const indexes: number[] = [];
  for (let index = start; index < plies.length; index += 2) indexes.push(index);
  return indexes;
}


export function startFenOf(plies: GuessPly[], startPly: number): string {
  return plies[Math.max(0, startPly)]?.fen ?? new Chess().fen();
}


export function prefixOf(plies: GuessPly[], startPly: number): SolutionPrefix | undefined {
  if (startPly <= 0 || plies.length === 0) return undefined;
  return {
    startFen: startFenOf(plies, 0),
    moves: plies.slice(0, startPly).map((ply) => ({
      san: ply.san,
      
      color: turnOf(ply.fen),
      uci: ply.uci,
    })),
  };
}


export function isGoodMove(rootCp: number | null, playedCp: number | null): boolean | null {
  if (rootCp === null || playedCp === null) return null;
  if (rootCp >= MATE_SCORE_CP) return playedCp >= MATE_SCORE_CP;
  if (rootCp <= -MATE_SCORE_CP) return playedCp <= -MATE_SCORE_CP;
  const clamped = Math.min(playedCp, rootCp);
  return rootCp - clamped <= GUESS_GOOD_THRESHOLD_CP;
}


export function nextCounters(
  counters: GuessCounters,
  move: { same: boolean; yourGood: boolean | null; playerGood: boolean | null },
): GuessCounters {
  return {
    movesPlayed: counters.movesPlayed + 1,
    yourGoodMoves: counters.yourGoodMoves + (move.yourGood ? 1 : 0),
    playerGoodMoves: counters.playerGoodMoves + (move.playerGood ? 1 : 0),
    sameMoves: counters.sameMoves + (move.same ? 1 : 0),
  };
}


export function addPlayerGood(counters: GuessCounters, good: boolean | null): GuessCounters {
  return { ...counters, playerGoodMoves: counters.playerGoodMoves + (good ? 1 : 0) };
}
