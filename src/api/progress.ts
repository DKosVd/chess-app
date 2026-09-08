import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';


export interface DailyRatingChange {
  
  date: string;
  ratingBefore: number;
  ratingAfter: number;
  delta: number;
  ratedPositions: number;
}


export interface ProgressSnapshot {
  trainingDays30: number;
  positions30: number;
  streak: number;
  trainingRating: number;
  ratedPositionsCount: number;
  masteredCount: number;
  dueReviewCount: number;
  
  history: DailyRatingChange[];
}

export const progressApi = {
  async get(): Promise<ProgressSnapshot> {
    return request<ProgressSnapshot>('/progress', { token: getAccessToken() });
  },
};
