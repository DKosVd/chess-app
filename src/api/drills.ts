import { request } from '@/lib/api';
import type { LeaderboardEntry } from '@/api/challenge';




export type DrillKind = 'EVAL' | 'GUESS' | 'QUIET' | 'INTUITION';


export type DrillMode = 'single' | 'storm';


export type DrillColor = 'w' | 'b';


export interface DrillFilter {
  
  q?: string;
  
  eco?: string;
  
  player?: string;
  
  opening?: string;
  
  opponent?: string;
  
  result?: DrillResult;
  
  fen?: string;
  
  color?: DrillColor;
}


export type DrillResult = 'WIN' | 'LOSS' | 'DRAW';


export const DRILL_QUERY_PARAM = 'q';
export const DRILL_ECO_PARAM = 'eco';
export const DRILL_OPENING_PARAM = 'opening';
export const DRILL_PLAYER_PARAM = 'player';
export const DRILL_OPPONENT_PARAM = 'opponent';
export const DRILL_RESULT_PARAM = 'result';
export const DRILL_FEN_PARAM = 'fen';
export const DRILL_COLOR_PARAM = 'color';


export const DRILL_PGN_PARAM = 'pgn';


export const DRILL_PLAYER_MIN_QUERY = 2;


export const DRILL_PLAYERS_LIMIT = 8;


export interface DrillPlayerSuggestion {
  
  name: string;
  
  games: number;
}


export function drillKindPath(kind: DrillKind): string {
  return kind.toLowerCase();
}


export const STORM_DRILL_KINDS: readonly DrillKind[] = ['EVAL', 'QUIET', 'INTUITION'];


export interface DrillKindStats {
  kind: DrillKind;
  attempted: number;
  correct: number;
  
  percentCorrect: number;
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
  | { yourGoodMoves: number; playerGoodMoves: number; sameMoves: number; movesPlayed: number }
  | Record<string, never>;


export const DRILL_SKIP_BODY: DrillAttemptBody = {};


export interface DrillAttemptResponse {
  applied: boolean;
  trainingRating: number;
  itemRating: number;
  
  attempted: number;
  correct: number;
  
  percentCorrect: number;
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
  
  async searchPlayers(
    query: string,
    limit = DRILL_PLAYERS_LIMIT,
  ): Promise<DrillPlayerSuggestion[]> {
    const params = new URLSearchParams({ q: query, limit: String(limit) });
    return request<DrillPlayerSuggestion[]>(`/drills/players?${params.toString()}`);
  },

  
  async next(
    kind: DrillKind,
    mode: DrillMode = 'single',
    filter: DrillFilter = {},
  ): Promise<DrillNextResponse> {
    
    const params = new URLSearchParams({ mode });
    if (filter.q) params.set(DRILL_QUERY_PARAM, filter.q);
    if (filter.eco) params.set(DRILL_ECO_PARAM, filter.eco);
    if (filter.opening) params.set(DRILL_OPENING_PARAM, filter.opening);
    if (filter.player) params.set(DRILL_PLAYER_PARAM, filter.player);
    if (filter.opponent) params.set(DRILL_OPPONENT_PARAM, filter.opponent);
    if (filter.result) params.set(DRILL_RESULT_PARAM, filter.result);
    if (filter.fen) params.set(DRILL_FEN_PARAM, filter.fen);
    if (filter.color) params.set(DRILL_COLOR_PARAM, filter.color);
    return request<DrillNextResponse>(`/drills/${drillKindPath(kind)}/next?${params.toString()}`);
  },

  
  async byId(id: string): Promise<DrillItem> {
    return request<DrillItem>(`/drills/${id}`);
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
