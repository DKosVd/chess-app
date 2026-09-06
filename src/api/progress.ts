import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';


export interface ProgressSnapshot {
  trainingDays30: number;
  positions30: number;
  streak: number;
  trainingRating: number;
  masteredCount: number;
  dueReviewCount: number;
}

export const progressApi = {
  async get(): Promise<ProgressSnapshot> {
    return request<ProgressSnapshot>('/progress', { token: getAccessToken() });
  },
};
