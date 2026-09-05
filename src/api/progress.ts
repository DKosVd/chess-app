import { request, USE_MOCKS } from '@/lib/api';
import { progressMock } from '@/mocks/progress-mock';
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
    return USE_MOCKS
      ? progressMock.get()
      : request<ProgressSnapshot>('/progress', { token: getAccessToken() });
  },
};
