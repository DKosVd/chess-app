import { request, USE_MOCKS } from '@/lib/api';
import { dailyPlanMock } from '@/mocks/daily-plan-mock';
import { getAccessToken } from '@/features/auth/auth-store';


export interface DailyPlanBlock {
  topic: string;
  positionIds: string[];
  coreCount: number;
}


export interface DailyPlan {
  date: string;
  groupId: string;
  version: number;
  source: string;
  timeBudget: string;
  focusThemeId: string | null;
  plannedCount: number;
  blocks: DailyPlanBlock[];
  visiblePositionIds: string[];
}

export const dailyPlanApi = {
  async get(): Promise<DailyPlan> {
    return USE_MOCKS
      ? dailyPlanMock.get()
      : request<DailyPlan>('/plans/daily', { token: getAccessToken() });
  },
};
