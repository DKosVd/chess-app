import { http, HttpResponse } from 'msw';
import type { DailyPlan, DailyPlanBlock } from '@/api/daily-plan';
import { DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { getProgressSnapshot } from '@/mocks/state/progress';
import { UNAUTHORIZED, jsonError } from './helpers';
import { userIdFromBearer } from './auth';
import { HTTP_STATUS } from '@/constants';
import type { FreeOnboardingInput } from '@/api/onboarding';



function localDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const BLOCKS: DailyPlanBlock[] = [
  {
    topic: 'Тактика',
    themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2cd', 
    themeCode: 'tactics',
    positionIds: DEMO_POSITION_IDS,
    coreCount: 1,
    done: 0,
    completedPositionIds: [],
  },
];

function dailyPlan(): DailyPlan {
  return {
    date: localDate(),
    groupId: '02020202-0202-4202-8202-020202020202', 
    version: 1,
    source: 'BUDGET',
    timeBudget: 'M30_45',
    focusThemeId: null,
    plannedCount: DEMO_POSITION_IDS.length,
    blocks: BLOCKS,
    visiblePositionIds: DEMO_POSITION_IDS,
    done: 0,
    progressPercent: 0,
    completedPositionIds: [],
  };
}

export const lightHandlers = [
  http.get('/api/v1/progress', ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return UNAUTHORIZED();
    return HttpResponse.json(getProgressSnapshot(userId));
  }),

  http.get('/api/v1/plans/daily', ({ request }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    return HttpResponse.json(dailyPlan());
  }),

  http.post('/api/v1/onboarding/free', async ({ request }) => {
    if (!userIdFromBearer(request)) return UNAUTHORIZED();
    const input = (await request.json().catch(() => ({}))) as Partial<FreeOnboardingInput>;
    if (!input.timeBudget || !input.mainGoal?.trim()) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'timeBudget and mainGoal are required');
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
