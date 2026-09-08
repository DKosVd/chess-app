import { request } from '@/lib/api';
import type { Session } from '@/api/session';




export type ReviewStatus = 'NONE' | 'DUE' | 'LEARNING' | 'MASTERED';


export type ReviewFilter = 'ALL' | 'DUE' | 'ERRORS' | 'WITH_HELP' | 'MASTERED' | 'FAVORITES';


export interface ReviewItem {
  positionId: string;
  reviewStatus: ReviewStatus;
  nextReviewAt: string | null;
  masteredAt: string | null;
  savedByUser: boolean;
  timesSeen: number;
  independentSolves: number;
  failures: number;
  hintsUsed: number;
}

export const reviewApi = {
  
  async list(filter: ReviewFilter = 'ALL'): Promise<ReviewItem[]> {
    return request<ReviewItem[]>(`/review?filter=${filter}`);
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
};
