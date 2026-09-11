import type { GuessMoveRecord } from './guess-moves';
import {
  GUESS_ACPL_ADVANTAGE_STEPS,
  GUESS_ACPL_FALLBACK,
  GUESS_ACPL_MAX_LOSS,
  GUESS_RATING_BASE,
  GUESS_RATING_DECAY,
  GUESS_RATING_ELO_STEP,
  GUESS_RATING_MAX,
  GUESS_RATING_MIN,
} from './constants';




export type GuessSide = 'user' | 'player';

export interface GuessRatingInput {
  records: GuessMoveRecord[];
  
  playerElo: number | null;
}

export interface GuessRatingEstimate {
  
  rating: number;
  
  base: number;
  
  acpl: number;
  
  playerAcpl: number;
  
  playerBase: number;
  
  accuracy: number;
  playerElo: number | null;
  
  adjusted: boolean;
}


function advantageFactor(advantageCp: number): number {
  for (const step of GUESS_ACPL_ADVANTAGE_STEPS) {
    if (advantageCp >= step.min) return step.factor;
  }
  return 1;
}


function moveOf(record: GuessMoveRecord, side: GuessSide) {
  return side === 'user'
    ? { uci: record.userUci, cp: record.userCp }
    : { uci: record.playerUci, cp: record.playerCp };
}


function lossOf(record: GuessMoveRecord, side: GuessSide): number | null {
  const { cp } = moveOf(record, side);
  if (record.bestCp === null || cp === null) return null;
  if (record.bestUci !== null && record.bestUci === moveOf(record, side).uci) return 0;
  const raw = Math.max(0, record.bestCp - cp);
  
  return Math.min(raw * advantageFactor(cp), GUESS_ACPL_MAX_LOSS);
}


export function acplOf(records: GuessMoveRecord[], side: GuessSide): number {
  let total = 0;
  let counted = 0;
  for (const record of records) {
    const loss = lossOf(record, side);
    if (loss === null) continue;
    total += loss;
    counted += 1;
  }
  return counted === 0 ? GUESS_ACPL_FALLBACK : total / counted;
}


export function ratingFromAcpl(acpl: number): number {
  return Math.round(GUESS_RATING_BASE * Math.exp(-GUESS_RATING_DECAY * acpl));
}


export function accuracyFromAcpl(acpl: number): number {
  return Math.round(100 * 0.995 ** acpl);
}


export function clampGuessRating(value: number): number {
  return Math.min(GUESS_RATING_MAX, Math.max(GUESS_RATING_MIN, value));
}


export function estimateGuessRating({
  records,
  playerElo,
}: GuessRatingInput): GuessRatingEstimate | null {
  if (records.length === 0) return null;

  const acpl = acplOf(records, 'user');
  const playerAcpl = acplOf(records, 'player');
  const base = ratingFromAcpl(acpl);
  let value = base;

  const elo = playerElo && playerElo > 0 ? playerElo : null;
  if (elo !== null) {
    if (acpl < playerAcpl) {
      
      value = Math.max(base, elo + Math.round((playerAcpl - acpl) * GUESS_RATING_ELO_STEP));
    } else if (acpl > playerAcpl) {
      
      value = Math.min(base, elo - Math.round((acpl - playerAcpl) * GUESS_RATING_ELO_STEP));
    }
  }

  return {
    rating: clampGuessRating(value),
    base,
    acpl,
    playerAcpl,
    playerBase: ratingFromAcpl(playerAcpl),
    accuracy: accuracyFromAcpl(acpl),
    playerElo: elo,
    adjusted: elo !== null && value !== base,
  };
}
