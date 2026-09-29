import { request } from '@/lib/api';
import type { MediaRef } from '@/api/media';

export type SessionType = 'DAILY_PLAN' | 'TRAINING_ROOM' | 'REVIEW' | 'CHALLENGE' | 'COURSE';

export type PositionResult =
  | 'SOLVED'
  | 'SOLVED_AFTER_ERROR'
  | 'SOLVED_WITH_HELP'
  | 'FAILED'
  | 'SKIPPED';


export type { SolutionNode, SolutionTree } from '@/features/board/solution';



export interface Position {
  id: string;
  
  pgn: string;
  fen: string;
  sideToMove: string;
  themeId?: string | null;
  topic: string;
  subtopic?: string | null;
  tags?: string[];
  editorialRating: number;
  
  calibratedRating?: number | null;
  ratingDeviation?: number;
  ratingVolatility?: number;
  ratedGames?: number;
  difficulty?: number;
  questionTitle: string;
  questionDescription?: string | null;
  keyIdea?: string | null;
  explanation?: string | null;
  videoId?: string | null;
  
  video?: MediaRef | null;
  status: string;
  version?: number;
}

export interface Session {
  id: string;
  type: SessionType;
  currentIndex: number;
  positionIds: string[];
  startedAt: string;
  finishedAt: string | null;
  metadata?: Record<string, unknown>;
}


export interface SessionAttempt {
  positionId: string;
  result: PositionResult;
  hadError: boolean;
  hintPieceUsed: boolean;
  hintMoveUsed: boolean;
  wrongMoves: string[];
  attemptCount: number;
  timeSpentSeconds: number;
}


export const sessionApi = {
  
  async getPosition(id: string): Promise<Position> {
    return request<Position>(`/positions/${id}`);
  },

  
  async complete(sessionId: string, attempts: SessionAttempt[]): Promise<Session> {
    return request<Session>(`/sessions/${sessionId}/complete`, {
      method: 'POST',
      body: { attempts },
    });
  },
};
