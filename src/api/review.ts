import { request } from '@/lib/api';
import type { DrillKind } from '@/api/drills';
import type { Session, SessionAttempt } from '@/api/session';




export type ReviewStatus = 'NONE' | 'DUE' | 'LEARNING' | 'MASTERED';


export type ReviewFilter = 'ALL' | 'DUE' | 'LEARNING' | 'WITH_HELP' | 'MASTERED' | 'FAVORITES';


export type ReviewSourceType = 'POSITION' | 'DRILL';


export type ReviewSessionType = 'DAILY_PLAN' | 'TRAINING_ROOM' | 'CHALLENGE' | 'REVIEW' | 'DRILL';


export interface ReviewCounts {
  
  duePlayNowCount: number;
  
  learningPlayNowCount: number;
  
  dueCount: number;
  
  learningCount: number;
}


export interface ReviewItem {
  
  positionId: string | null;
  reviewStatus: ReviewStatus;
  
  playNow: boolean;
  
  boardSvg?: string;
  nextReviewAt: string | null;
  masteredAt: string | null;
  savedByUser: boolean;
  timesSeen: number;
  independentSolves: number;
  failures: number;
  hintsUsed: number;
  fen: string;
  sideToMove: string;
  category: string;
  topic: string;
  questionTitle: string;
  editorialRating: number;
  themeId: string | null;
  difficulty: number;
  tags: string[];
  
  sourceType?: ReviewSourceType | null;
  sessionType?: ReviewSessionType | null;
  
  drillKind?: DrillKind | null;
  drillItemId?: string | null;
  result?: string | null;
  playedAt?: string | null;
  score?: number | null;
}


export interface ReviewPage extends ReviewCounts {
  items: ReviewItem[];
  page: number;
  pageSize: number;
  total: number;
}

export const reviewApi = {
  
  async list(filter: ReviewFilter = 'ALL', page = 1, pageSize = 20): Promise<ReviewPage> {
    return request<ReviewPage>(`/review?filter=${filter}&page=${page}&pageSize=${pageSize}`);
  },

  
  async start(): Promise<Session> {
    return request<Session>('/review/start', {
      method: 'POST',
    });
  },

  
  async favorite(positionId: string): Promise<ReviewItem> {
    return request<ReviewItem>(`/review/${positionId}/favorite`, {
      method: 'POST',
    });
  },

  
  async attempt(attempt: SessionAttempt): Promise<void> {
    await request<void>('/attempts', {
      method: 'POST',
      body: attempt,
    });
  },
};
