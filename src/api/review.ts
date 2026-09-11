import { request } from '@/lib/api';
import type { Session, SessionAttempt } from '@/api/session';




export type ReviewStatus = 'NONE' | 'DUE' | 'LEARNING' | 'MASTERED';


export type PlayBucket = 'DUE_PLAY_NOW' | 'LEARNING_PLAY_NOW' | 'WAITING' | 'MASTERED' | 'NONE';


export type ReviewFilter =
  | 'ALL'
  | 'DUE'
  | 'DUE_PLAY_NOW'
  | 'LEARNING_PLAY_NOW'
  | 'WAITING'
  | 'ERRORS'
  | 'WITH_HELP'
  | 'MASTERED'
  | 'FAVORITES';


export interface ReviewItem {
  positionId: string;
  reviewStatus: ReviewStatus;
  
  playBucket: PlayBucket;
  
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
}


export interface ReviewPage {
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
