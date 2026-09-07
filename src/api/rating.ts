import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';




export interface RatingChange {
  positionId?: string;
  ratingBefore?: number;
  ratingAfter?: number;
  delta?: number;
  actual?: number;
  at: string;
}


export interface RatingMeResponse {
  trainingRating: number;
  ratedPositionsCount: number;
  history: RatingChange[];
}


export interface WeeklyReview {
  
  weekStart: string;
  trainingDays: number;
  positionsDone: number;
  
  solvedPercent: number;
  
  ratingDelta: number;
  
  demotionRecommended: boolean;
}

export const ratingApi = {
  
  async me(): Promise<RatingMeResponse> {
    return request<RatingMeResponse>('/rating/me', { token: getAccessToken() });
  },

  
  async weeklyReview(weekStart: string): Promise<WeeklyReview> {
    return request<WeeklyReview>(`/progress/weekly-review?weekStart=${weekStart}`, {
      token: getAccessToken(),
    });
  },
};
