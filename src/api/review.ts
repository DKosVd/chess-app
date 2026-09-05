import { request, USE_MOCKS } from '@/lib/api';
import { reviewMock } from '@/mocks/review-mock';
import { getAccessToken } from '@/features/auth/auth-store';
import type { Session } from '@/api/session';




export type ReviewStatus = 'NONE' | 'DUE' | 'LEARNING' | 'MASTERED';


export type ReviewFilter =
  | 'ALL'
  | 'DUE'
  | 'ERRORS'
  | 'WITH_HELP'
  | 'MASTERED'
  | 'FAVORITES';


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
    return USE_MOCKS
      ? reviewMock.list(filter)
      : request<ReviewItem[]>(`/review?filter=${filter}`, { token: getAccessToken() });
  },

  
  async start(): Promise<Session> {
    return USE_MOCKS
      ? reviewMock.start()
      : request<Session>('/review/start', {
          method: 'POST',
          token: getAccessToken(),
        });
  },

  
  async favorite(positionId: string): Promise<ReviewItem> {
    return USE_MOCKS
      ? reviewMock.favorite(positionId)
      : request<ReviewItem>(`/review/${positionId}/favorite`, {
          method: 'POST',
          token: getAccessToken(),
        });
  },
};
