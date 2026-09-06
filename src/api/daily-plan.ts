import { request } from '@/lib/api';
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
    return request<DailyPlan>('/plans/daily', { token: getAccessToken() });
  },
};
