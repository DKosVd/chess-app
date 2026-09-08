import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';




export interface WeeklyReview {
  
  weekStart: string;
  trainingDays: number;
  
  positionsAttempted: number;
  
  independent: number;
  
  withError: number;
  
  withHelp: number;
  ratingBefore: number;
  ratingAfter: number;
  ratingDelta: number;
  strongestTheme?: string | null;
  weakestTheme?: string | null;
  groupCode?: string | null;
  promotionRecommended?: boolean;
  
  demotionRecommended?: boolean;
  recommendedTrainer?: string | null;
}

export const ratingApi = {
  
  async weeklyReview(weekStart: string): Promise<WeeklyReview> {
    return request<WeeklyReview>(`/progress/weekly-review?weekStart=${weekStart}`, {
      token: getAccessToken(),
    });
  },
};
