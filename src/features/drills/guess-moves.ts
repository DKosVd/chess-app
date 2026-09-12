import { Chess } from 'chess.js';
import type { EngineEval, EngineScore } from '@/features/engine/engine-client';
import { MATE_SCORE_CP } from '@/lib/format-eval';
import { GUESS_GOOD_THRESHOLD_CP } from './constants';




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


export function stripPgnAnnotations(pgn: string): string {
  const lines = pgn.split(/\r?\n/);
  const head: string[] = [];
  let index = 0;
  while (index < lines.length && (/^\s*\[/.test(lines[index]) || lines[index].trim() === '')) {
    head.push(lines[index]);
    index += 1;
  }
  const movetext = lines
    .slice(index)
    .map((line) => line.replace(/;[^\n]*/g, ' '))
    .join(' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\$\d+/g, ' ');
  return [...head, movetext].join('\n');
}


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


export function userPlyIndexes(plies: GuessPly[], startPly: number): number[] {
  const indexes: number[] = [];
  for (let index = Math.max(0, startPly); index < plies.length; index += 2) indexes.push(index);
  return indexes;
}


export function startFenOf(plies: GuessPly[], startPly: number): string {
  return plies[Math.max(0, startPly)]?.fen ?? new Chess().fen();
}


export function scoreToCp(score: EngineScore | null): number | null {
  if (!score) return null;
  if (score.kind === 'cp') return score.value;
  return score.value > 0 ? MATE_SCORE_CP : -MATE_SCORE_CP;
}


export function evalAfterMoveCp(evaluation: EngineEval): number | null {
  const cp = scoreToCp(evaluation.score);
  return cp === null ? null : -cp;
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
