import { request, USE_MOCKS } from '@/lib/api';
import { sessionMock } from '@/mocks/session-mock';
import { getAccessToken } from '@/features/auth/auth-store';

export type SessionType =
  | 'DAILY_PLAN'
  | 'TRAINING_ROOM'
  | 'REVIEW'
  | 'DAILY_CHALLENGE'
  | 'DIAGNOSTIC'
  | 'COURSE';

export type PositionResult =
  | 'SOLVED'
  | 'SOLVED_AFTER_ERROR'
  | 'SOLVED_WITH_HELP'
  | 'FAILED'
  | 'SKIPPED';


export type TrainingCategory =
  | 'TACTICS'
  | 'CALCULATION'
  | 'STRATEGY'
  | 'DEFENSE'
  | 'ENDGAME';

export interface SolutionNode {
  id: string;
  uciMove: string;
  san?: string | null;
  isDecisionPoint?: boolean;
  acceptedAlternatives?: string[];
  replyUci?: string | null;
  children?: SolutionNode[];
}

export interface SolutionTree {
  rootChildren: SolutionNode[];
}

export interface Position {
  id: string;
  fen: string;
  sideToMove: string;
  category: string;
  topic: string;
  editorialRating: number;
  questionTitle: string;
  questionDescription?: string | null;
  keyIdea?: string | null;
  explanation?: string | null;
  solution: SolutionTree;
  status: string;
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
  
  async startTrainingRoom(category: TrainingCategory, volume = 10): Promise<Session> {
    return USE_MOCKS
      ? sessionMock.startTrainingRoom(category, volume)
      : request<Session>('/training-room', {
          method: 'POST',
          body: { category, volume },
          token: getAccessToken(),
        });
  },

  
  async startDailyPlan(): Promise<Session> {
    return USE_MOCKS
      ? sessionMock.startDailyPlan()
      : request<Session>('/plans/daily/start', {
          method: 'POST',
          token: getAccessToken(),
        });
  },

  
  async getPosition(id: string): Promise<Position> {
    return USE_MOCKS
      ? sessionMock.getPosition(id)
      : request<Position>(`/positions/${id}`, { token: getAccessToken() });
  },

  
  async complete(sessionId: string, attempts: SessionAttempt[]): Promise<Session> {
    return USE_MOCKS
      ? sessionMock.complete(sessionId, attempts)
      : request<Session>(`/sessions/${sessionId}/complete`, {
          method: 'POST',
          body: { attempts },
          token: getAccessToken(),
        });
  },
};
