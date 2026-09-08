import { request } from '@/lib/api';
import { getAccessToken } from '@/features/auth/auth-store';


export interface DailyPlanBlock {
  topic: string;
  
  themeId: string;
  
  themeCode: string;
  positionIds: string[];
  coreCount: number;
  
  done: number;
  completedPositionIds: string[];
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
  
  done: number;
  
  progressPercent: number;
  completedPositionIds: string[];
}

export const dailyPlanApi = {
  async get(): Promise<DailyPlan> {
    return request<DailyPlan>('/plans/daily', { token: getAccessToken() });
  },
};
