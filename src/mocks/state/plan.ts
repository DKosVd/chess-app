import type { DailyPlan } from '@/api/daily-plan';
import type { Position, SessionAttempt } from '@/api/session';
import { DEMO_POSITIONS } from '@/mocks/data/positions';




const PLAN_CATEGORIES = [
  { topic: 'Тактика', themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2c1', themeCode: 'tactics' },
  {
    topic: 'Расчёт',
    themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2c2',
    themeCode: 'calculation',
  },
  {
    topic: 'Стратегия',
    themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2c3',
    themeCode: 'strategy',
  },
  { topic: 'Защита', themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2c4', themeCode: 'defense' },
  { topic: 'Эндшпиль', themeId: 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2c5', themeCode: 'endgame' },
] as const;

const DAY_SIZE_PER_CATEGORY = 10;

const WEAK_SPOT_CATEGORIES = ['TACTICS', 'ENDGAME'] as const;


const CATEGORY_OF_THEME: Record<string, string> = {
  tactics: 'TACTICS',
  calculation: 'CALCULATION',
  strategy: 'STRATEGY',
  defense: 'DEFENSE',
  endgame: 'ENDGAME',
};


const RATING_START = 1482;
const RATING_STEP = 8;


function localDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}


function dailyCardId(categoryIndex: number, cardIndex: number): string {
  const category = categoryIndex + 1;
  const card = String(cardIndex + 1).padStart(2, '0');
  return `aaaaaaaa-bbbb-4ccc-8ddd-c${category}${card}00000000`;
}


function cardsOfCategory(categoryIndex: number): Position[] {
  return Array.from({ length: DAY_SIZE_PER_CATEGORY }, (_, cardIndex) => {
    const base = DEMO_POSITIONS[(cardIndex + categoryIndex * 2) % DEMO_POSITIONS.length];
    if (!base) throw new Error('В демо-сиде нет карточек для плана дня');
    return { ...base, id: dailyCardId(categoryIndex, cardIndex) };
  });
}

function seedPlan(): DailyPlan {
  const blocks = PLAN_CATEGORIES.map((category, categoryIndex) => {
    const positions = cardsOfCategory(categoryIndex);
    const positionIds = positions.map((position) => position.id);
    return {
      ...category,
      positionIds,
      positions,
      coreCount: positionIds.length,
      done: 0,
      completedPositionIds: [],
    };
  });
  const ids = blocks.flatMap((block) => block.positionIds);
  return {
    date: localDate(),
    groupId: '02020202-0202-4202-8202-020202020202', 
    version: 1,
    source: 'BUDGET',
    timeBudget: 'M90_PLUS',
    focusThemeId: null,
    plannedCount: ids.length,
    blocks,
    visiblePositionIds: ids,
    done: 0,
    progressPercent: 0,
    completedPositionIds: [],
    weakSpotDay: true,
    weakSpotCategories: [...WEAK_SPOT_CATEGORIES],
  };
}

const plans: Record<string, DailyPlan> = {};


export function resetPlanState(): void {
  for (const key of Object.keys(plans)) delete plans[key];
}


export function getDailyPlan(userId: string): DailyPlan {
  plans[userId] ??= seedPlan();
  return structuredClone(plans[userId]);
}


export function recordPlanAttempt(userId: string, attempt: SessionAttempt): DailyPlan {
  const plan = (plans[userId] ??= seedPlan());
  
  const block = (plan.blocks ?? []).find((candidate) =>
    (candidate.positionIds ?? []).includes(attempt.positionId),
  );
  
  const first = block && !(block.completedPositionIds ?? []).includes(attempt.positionId);
  if (block && first) {
    block.completedPositionIds = [...(block.completedPositionIds ?? []), attempt.positionId];
    block.done = block.completedPositionIds.length;
    plan.completedPositionIds = [...(plan.completedPositionIds ?? []), attempt.positionId];
    plan.done = plan.completedPositionIds.length;
    plan.progressPercent = plan.plannedCount
      ? Math.round((plan.done / plan.plannedCount) * 100)
      : 0;
  }
  const clone = structuredClone(plan);
  
  
  const solved = attempt.result === 'SOLVED' || attempt.result === 'SOLVED_AFTER_ERROR';
  
  
  clone.xpGained = first && solved ? 10 : 0;
  if (clone.blocks && first && solved) {
    const before = RATING_START + (clone.done - 1) * RATING_STEP;
    clone.ratingChange = {
      category: CATEGORY_OF_THEME[block?.themeCode ?? ''] ?? 'TACTICS',
      ratingBefore: before,
      ratingAfter: before + RATING_STEP,
    };
  }
  return clone;
}
