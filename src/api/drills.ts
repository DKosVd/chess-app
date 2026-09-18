import { request } from '@/lib/api';
import type { LeaderboardEntry } from '@/api/challenge';




export type DrillKind = 'EVAL' | 'GUESS' | 'QUIET' | 'INTUITION';


export type DrillMode = 'single' | 'storm';


export interface DrillFilter {
  
  opening?: string;
  
  player?: string;
}


export const DRILL_OPENING_QUERY_PARAM = 'opening';
export const DRILL_PLAYER_QUERY_PARAM = 'player';


export function drillKindPath(kind: DrillKind): string {
  return kind.toLowerCase();
}


export const STORM_DRILL_KINDS: readonly DrillKind[] = ['EVAL', 'QUIET', 'INTUITION'];


export interface DrillKindRating {
  kind: DrillKind;
  rating: number;
  deviation: number;
  volatility: number;
  games: number;
}


export interface DrillTopMove {
  san: string;
  uci?: string | null;
  evaluation: number;
}


export interface DrillGame {
  white?: string | null;
  black?: string | null;
  whiteElo?: number | null;
  blackElo?: number | null;
  whiteTitle?: string | null;
  blackTitle?: string | null;
  event?: string | null;
  site?: string | null;
  eco?: string | null;
  opening?: string | null;
  timeControl?: string | null;
  result?: string | null;
  playedOn?: string | null;
  url?: string | null;
}


export interface DrillItem {
  id: string;
  kind: DrillKind;
  rating: number;
  
  fen?: string | null;
  
  evaluation?: number | null;
  
  bestMove?: string | null;
  
  pgn?: string | null;
  
  startPly?: number | null;
  
  topMoves?: DrillTopMove[] | null;
  
  colorToMove?: 'w' | 'b' | null;
  
  topMove?: DrillScoredMove | null;
  game?: DrillGame | null;
}


export interface DrillScoredMove {
  san: string;
  
  evaluation: number;
  uci?: string | null;
}


export interface DrillNextResponse {
  items: DrillItem[];
  mode: DrillMode;
  runId?: string | null;
}


export type DrillAttemptBody =
  | { correct: boolean }
  | { score: number }
  | { yourGoodMoves: number; playerGoodMoves: number; sameMoves: number; movesPlayed: number };


export interface DrillAttemptResponse {
  applied: boolean;
  trainingRating: number;
  kindRating: number;
  itemRating: number;
  yourEstimatedRating?: number | null;
  playerEstimatedRating?: number | null;
  yourGoodMoves?: number | null;
  playerGoodMoves?: number | null;
  sameMoves?: number | null;
  movesPlayed?: number | null;
}


export interface DrillStormSubmitBody {
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  
  runId?: string | null;
  
  date?: string;
}


export interface DrillStormAttempt {
  id: string;
  kind: DrillKind;
  date: string;
  userId?: string;
  correct: number;
  errors: number;
  timeSpentSeconds: number;
  runId?: string | null;
  finishedAt?: string;
}

export const drillsApi = {
  
  async next(
    kind: DrillKind,
    mode: DrillMode = 'single',
    filter: DrillFilter = {},
  ): Promise<DrillNextResponse> {
    
    const params = new URLSearchParams({ mode });
    if (filter.opening) params.set(DRILL_OPENING_QUERY_PARAM, filter.opening);
    if (filter.player) params.set(DRILL_PLAYER_QUERY_PARAM, filter.player);
    return request<DrillNextResponse>(`/drills/${drillKindPath(kind)}/next?${params.toString()}`);
  },

  
  async attempt(id: string, body: DrillAttemptBody): Promise<DrillAttemptResponse> {
    return request<DrillAttemptResponse>(`/drills/${id}/attempts`, {
      method: 'POST',
      body,
    });
  },

  
  async submitStorm(kind: DrillKind, body: DrillStormSubmitBody): Promise<DrillStormAttempt> {
    return request<DrillStormAttempt>(`/drills/${drillKindPath(kind)}/storm/submit`, {
      method: 'POST',
      body,
    });
  },

  
  async stormLeaderboard(kind: DrillKind, date?: string): Promise<LeaderboardEntry[]> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return request<LeaderboardEntry[]>(`/drills/${drillKindPath(kind)}/storm/leaderboard${qs}`);
  },
};
