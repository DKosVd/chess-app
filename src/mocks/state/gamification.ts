import type {
  Achievement,
  AchievementsResponse,
  DayResult,
  GamificationProfile,
  GamificationSnapshot,
  QuestCode,
  QuestItem,
  ShopItem,
  ShopResponse,
  Trial,
} from '@/api/gamification';
import type { Tier } from '@/api/auth';
import { SEED_USERS } from '@/mocks/data/users';
import { todayIsoDate } from '@/lib/today-iso';



export class MockGamificationError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
    this.name = 'MockGamificationError';
  }
}

interface GamificationState {
  snapshot: GamificationSnapshot;
  achievements: Achievement[];
  shop: ShopItem[];
}

interface QuestSeed {
  code: QuestCode;
  weight: number;
  done: number;
  target: number;
  href: string;
  titleKey: string;
}

const QUEST_HREF: Record<QuestCode, string> = {
  PLAN: '/',
  MASTER: '/training-room/master-moves',
  CHALLENGE: '/training-room/challenge',
  LICHESS: '/training-room/puzzles',
  BOTS: '/playground',
  IDEA: '/catalog',
  ANALYSIS: '/game-review',
  STUDIO: '/studios',
  ROTATION: '/training-room/drills',
};

function quest(seed: Omit<QuestSeed, 'href'> & { href?: string }): QuestItem {
  return {
    ...seed,
    href: seed.href ?? QUEST_HREF[seed.code],
  };
}


function weightDone(items: QuestItem[]): number {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  if (total === 0) return 0;
  const done = items.reduce(
    (sum, item) => sum + item.weight * Math.min(1, item.done / Math.max(1, item.target)),
    0,
  );
  return Math.round((done / total) * 100);
}

const PAID_ITEMS: QuestItem[] = [
  quest({ code: 'PLAN', weight: 25, done: 1, target: 1, titleKey: 'plan' }),
  quest({ code: 'MASTER', weight: 20, done: 1, target: 1, titleKey: 'master' }),
  quest({ code: 'CHALLENGE', weight: 15, done: 1, target: 1, titleKey: 'challenge' }),
  quest({ code: 'LICHESS', weight: 15, done: 1, target: 5, titleKey: 'lichess' }),
  quest({ code: 'BOTS', weight: 10, done: 0, target: 1, titleKey: 'bots' }),
  quest({ code: 'IDEA', weight: 10, done: 0, target: 1, titleKey: 'idea' }),
  quest({ code: 'ANALYSIS', weight: 5, done: 0, target: 1, titleKey: 'analysis' }),
];

const TRIAL_ITEMS: QuestItem[] = [
  quest({ code: 'PLAN', weight: 40, done: 1, target: 1, titleKey: 'plan' }),
  quest({ code: 'LICHESS', weight: 30, done: 1, target: 3, titleKey: 'lichess' }),
  quest({ code: 'BOTS', weight: 30, done: 0, target: 1, titleKey: 'bots' }),
];

const FREE_ITEMS: QuestItem[] = [
  quest({ code: 'PLAN', weight: 25, done: 0, target: 1, titleKey: 'plan' }),
  quest({ code: 'LICHESS', weight: 20, done: 0, target: 3, titleKey: 'lichess' }),
  quest({ code: 'BOTS', weight: 20, done: 0, target: 1, titleKey: 'bots' }),
  quest({ code: 'CHALLENGE', weight: 15, done: 0, target: 1, titleKey: 'challenge' }),
  quest({ code: 'IDEA', weight: 10, done: 0, target: 1, titleKey: 'idea' }),
  quest({ code: 'ANALYSIS', weight: 10, done: 0, target: 1, titleKey: 'analysis' }),
];

const RESULT: DayResult = {
  xp: 135,
  pebbles: 10,
  parts: [
    { code: 'PLAN', label: 'План дня', xp: 60 },
    { code: 'MASTER', label: 'Ход мастера', xp: 16 },
    { code: 'CHALLENGE', label: 'Челлендж дня', xp: 25 },
    { code: 'DAY', label: 'День зачтён', xp: 25 },
    { code: 'STREAK', label: 'Серия', xp: 9 },
  ],
  achievements: [],
};

function profileFor(tier: Tier): GamificationProfile {
  const base =
    tier === 'FREE'
      ? { xp: 180, level: 3, levelXp: 20, levelXpToNext: 90, pebbles: 40, streak: 1, streakBest: 1 }
      : tier === 'LITE'
        ? {
            xp: 1240,
            level: 10,
            levelXp: 101,
            levelXpToNext: 166,
            pebbles: 120,
            streak: 3,
            streakBest: 6,
          }
        : {
            xp: 1580,
            level: 12,
            levelXp: 70,
            levelXpToNext: 190,
            pebbles: 180,
            streak: 5,
            streakBest: 9,
          };
  return {
    ...base,
    trainingDays30: tier === 'FREE' ? 4 : 14,
    tier,
    title: tier === 'FREE' ? null : 'Тактик недели',
  };
}

function trialFor(tier: Tier): Trial {
  if (tier !== 'FREE') {
    return { active: false, daysUsed: 5, daysTotal: 5, finishedOn: '2026-08-30' };
  }
  if (import.meta.env.VITE_MOCK_TRIAL === '0') {
    return { active: false, daysUsed: 5, daysTotal: 5, finishedOn: '2026-11-20' };
  }
  return { active: true, daysUsed: 2, daysTotal: 5, finishedOn: null };
}

function dayFor(tier: Tier, pebbles: number, trial: Trial): GamificationSnapshot['day'] {
  const items = tier === 'FREE' ? (trial.active ? TRIAL_ITEMS : FREE_ITEMS) : PAID_ITEMS;
  const done = weightDone(items);
  return {
    date: todayIsoDate(),
    tier,
    setCode: tier === 'FREE' ? (trial.active ? 'TRIAL' : 'FREE') : 'PAID',
    threshold: 70,
    state: done >= 100 ? 'full' : done >= 70 ? 'closed' : done > 0 ? 'partial' : 'none',
    weightDone: done,
    resultSeen: true,
    items,
    result:
      done >= 70
        ? {
            ...RESULT,
            pebbles: Math.round(pebbles / 12),
          }
        : null,
  };
}

function achievement(
  over: Pick<
    Achievement,
    | 'code'
    | 'category'
    | 'titleKey'
    | 'title'
    | 'description'
    | 'color'
    | 'xp'
    | 'pebbles'
    | 'done'
    | 'target'
  > &
    Partial<Pick<Achievement, 'unlocked' | 'unlockedAt'>>,
): Achievement {
  return {
    ...over,
    unlocked: over.unlocked ?? over.done >= over.target,
    unlockedAt: over.unlockedAt ?? (over.done >= over.target ? '2026-11-20' : null),
  };
}

const ACHIEVEMENTS: Achievement[] = [
  achievement({
    code: 'first-day',
    category: 'TASKS',
    titleKey: 'plan-first',
    title: 'Первый день',
    description: 'Закрой один тренировочный день.',
    color: 'var(--good)',
    xp: 20,
    pebbles: 5,
    done: 1,
    target: 1,
  }),
  achievement({
    code: 'fifty',
    category: 'TASKS',
    titleKey: 'tasks-50',
    title: 'Полсотни',
    description: 'Реши 50 задач.',
    color: 'var(--accent)',
    xp: 60,
    pebbles: 25,
    done: 37,
    target: 50,
  }),
  achievement({
    code: 'streak-7',
    category: 'STREAK',
    titleKey: 'streak-7',
    title: 'Неделя подряд',
    description: 'Тренируйся семь дней подряд.',
    color: 'var(--gold)',
    xp: 80,
    pebbles: 30,
    done: 3,
    target: 7,
  }),
  achievement({
    code: 'challenge-clean',
    category: 'CHALLENGES',
    titleKey: 'challenge-clean',
    title: 'Без ошибок',
    description: 'Пройди челлендж без ошибок.',
    color: 'var(--accent)',
    xp: 50,
    pebbles: 20,
    done: 0,
    target: 1,
  }),
  achievement({
    code: 'boss-first',
    category: 'CHALLENGES',
    titleKey: 'boss-first',
    title: 'Первый босс',
    description: 'Обыграй первого босса.',
    color: 'var(--miss)',
    xp: 40,
    pebbles: 15,
    done: 1,
    target: 1,
  }),
  achievement({
    code: 'accuracy',
    category: 'TASKS',
    titleKey: 'tasks-20',
    title: 'Точность',
    description: 'Реши 20 задач без подсказок.',
    color: 'var(--good)',
    xp: 60,
    pebbles: 25,
    done: 12,
    target: 20,
  }),
];

const SHOP_ITEMS: ShopItem[] = [
  {
    sku: 'piece-amber',
    category: 'pieces',
    titleKey: 'piece-amber',
    asset: null,
    title: 'Янтарные фигуры',
    description: 'Тёплый набор фигур для деревянных досок.',
    price: 80,
    color: 'var(--gold)',
    owned: false,
  },
  {
    sku: 'piece-violet',
    category: 'pieces',
    titleKey: 'piece-violet',
    asset: null,
    title: 'Фиолетовые фигуры',
    description: 'Контрастный набор для ночной темы.',
    price: 90,
    color: 'var(--premium-cta-end)',
    owned: false,
  },
  {
    sku: 'board-green',
    category: 'boards',
    titleKey: 'board-green',
    asset: null,
    title: 'Турнирная зелень',
    description: 'Спокойная доска в зелёных тонах.',
    price: 100,
    color: 'var(--good)',
    owned: false,
  },
  {
    sku: 'board-night',
    category: 'boards',
    titleKey: 'board-night',
    asset: null,
    title: 'Ночная доска',
    description: 'Тёмная доска с мягким контрастом.',
    price: 120,
    color: 'var(--surface-3)',
    owned: true,
  },
  {
    sku: 'bg-dawn',
    category: 'backgrounds',
    titleKey: 'bg-dawn',
    asset: null,
    title: 'Рассвет',
    description: 'Тёплый фон для главной.',
    price: 60,
    color: 'var(--accent-soft)',
    owned: false,
  },
  {
    sku: 'bg-forest',
    category: 'backgrounds',
    titleKey: 'bg-forest',
    asset: null,
    title: 'Лес',
    description: 'Глубокий зелёный фон.',
    price: 60,
    color: 'var(--good)',
    owned: false,
  },
  {
    sku: 'frame-bronze',
    category: 'frames',
    titleKey: 'frame-bronze',
    asset: null,
    title: 'Бронзовая рамка',
    description: 'Рамка профиля для первого сезона.',
    price: 50,
    color: 'var(--gold-light)',
    owned: true,
  },
  {
    sku: 'frame-mint',
    category: 'frames',
    titleKey: 'frame-mint',
    asset: null,
    title: 'Мятная рамка',
    description: 'Светлая рамка с холодным акцентом.',
    price: 70,
    color: 'var(--accent-text)',
    owned: false,
  },
  {
    sku: 'course-openings',
    category: 'courses',
    titleKey: 'course-openings',
    asset: null,
    title: 'Основы дебютов',
    description: 'Небольшой курс о первых ходах.',
    price: 150,
    color: 'var(--accent)',
    owned: false,
  },
];

const states: Record<string, GamificationState> = {};

function tierOf(userId: string): Tier {
  return SEED_USERS.find((user) => user.id === userId)?.tier ?? 'FREE';
}

function seed(userId: string): GamificationState {
  const tier = tierOf(userId);
  const profile = profileFor(tier);
  const trial = trialFor(tier);
  const snapshot: GamificationSnapshot = {
    profile,
    trial,
    day: dayFor(tier, profile.pebbles, trial),
  };
  const achievements = ACHIEVEMENTS.map((item) => ({
    ...item,
    unlocked: item.code === 'first-day' || item.code === 'boss-first',
    unlockedAt: item.code === 'first-day' || item.code === 'boss-first' ? '2026-11-20' : null,
  }));
  return {
    snapshot,
    achievements,
    shop: SHOP_ITEMS.map((item) => ({ ...item })),
  };
}

function stateOf(userId: string): GamificationState {
  states[userId] ??= seed(userId);
  return states[userId];
}

export function getGamification(userId: string): GamificationSnapshot {
  return structuredClone(stateOf(userId).snapshot);
}

export function getAchievements(userId: string): AchievementsResponse {
  const items = stateOf(userId).achievements;
  return {
    items: structuredClone(items),
    unlockedCount: items.filter((item) => item.unlocked).length,
    totalCount: items.length,
  };
}

export function getShop(userId: string): ShopResponse {
  const state = stateOf(userId);
  return { pebbles: state.snapshot.profile.pebbles, items: structuredClone(state.shop) };
}

export function markResultSeen(userId: string): GamificationSnapshot {
  const state = stateOf(userId);
  state.snapshot.day.resultSeen = true;
  return structuredClone(state.snapshot);
}

export function purchase(userId: string, sku: string): { item: ShopItem; pebbles: number } {
  const state = stateOf(userId);
  const item = state.shop.find((candidate) => candidate.sku === sku);
  if (!item) throw new MockGamificationError(404, 'ITEM_NOT_FOUND');
  if (item.owned) throw new MockGamificationError(409, 'ALREADY_OWNED');
  if (item.price > state.snapshot.profile.pebbles) {
    throw new MockGamificationError(402, 'INSUFFICIENT_PEBBLES');
  }

  item.owned = true;
  state.snapshot.profile.pebbles -= item.price;

  return { item: structuredClone(item), pebbles: state.snapshot.profile.pebbles };
}


export function resetGamificationState(): void {
  for (const key of Object.keys(states)) delete states[key];
}
