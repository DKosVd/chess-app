import type { Tier } from '@/api/auth';
import { request } from '@/lib/api';


export type QuestCode =
  | 'PLAN'
  | 'MASTER'
  | 'CHALLENGE'
  | 'LICHESS'
  | 'BOTS'
  | 'IDEA'
  | 'ANALYSIS'
  | 'STUDIO'
  | 'ROTATION';


export interface QuestItem {
  
  id?: string;
  code: QuestCode;
  
  weight: number;
  done: number;
  target: number;
  
  href?: string | null;
  
  titleKey: string;
  
  sort?: number;
}


export type DayState = 'none' | 'partial' | 'closed' | 'full';

export type DaySetCode = 'TRIAL' | 'FREE' | 'PAID';


export interface DayXpPart {
  code: string;
  label: string;
  xp: number;
}


export interface DayAchievement {
  code: string;
  title: string;
  color: string;
  xp: number;
  pebbles: number;
}

export interface DayResult {
  xp: number;
  pebbles: number;
  parts: DayXpPart[];
  achievements: DayAchievement[];
}


export interface GamificationDay {
  
  id?: string;
  date: string;
  tier: Tier;
  setCode: DaySetCode;
  threshold: number;
  state: DayState;
  
  weightDone: number;
  resultSeen: boolean;
  
  closedAt?: string | null;
  fullAt?: string | null;
  resultSeenAt?: string | null;
  items: QuestItem[];
  
  result?: DayResult | null;
}


export interface GamificationProfile {
  xp: number;
  level: number;
  
  levelXp: number;
  
  levelXpToNext: number | null;
  pebbles: number;
  streak: number;
  streakBest: number;
  trainingDays30: number;
  tier: Tier;
  
  timezone?: string;
  lastTrainingDate?: string | null;
  
  title?: string | null;
}

export interface Trial {
  active: boolean;
  daysUsed: number;
  daysTotal: number;
  startedOn?: string | null;
  finishedOn: string | null;
}


export interface GamificationSnapshot {
  profile: GamificationProfile;
  trial: Trial;
  day: GamificationDay;
}


export interface Achievement {
  code: string;
  
  category: string | null;
  done: number;
  target: number;
  unlocked: boolean;
  unlockedAt: string | null;
  xp: number;
  pebbles: number;
  
  titleKey: string | null;
  
  title?: string | null;
  description?: string | null;
  
  color?: string | null;
}

export interface AchievementsResponse {
  items: Achievement[];
  
  unlockedCount: number;
  totalCount: number;
}

export type ShopCategory = 'pieces' | 'boards' | 'backgrounds' | 'frames' | 'courses';


export interface ShopItem {
  sku: string;
  category: ShopCategory;
  price: number;
  owned: boolean;
  
  titleKey: string | null;
  
  asset: string | null;
  
  sort?: number;
  
  title?: string | null;
  description?: string | null;
  color?: string | null;
}

export interface ShopResponse {
  pebbles: number;
  items: ShopItem[];
}

export interface GamificationReward {
  kind: string;
  amount: number;
}


export interface GamificationEvent {
  type: string;
  code?: string | null;
  level?: number | null;
  state?: string | null;
  streak?: number | null;
  xp?: number | null;
  pebbles?: number | null;
  done?: number | null;
  target?: number | null;
  sku?: string | null;
  price?: number | null;
  rewards?: GamificationReward[];
}


export interface PurchaseResponse {
  purchaseId: string | null;
  pebbles: number;
  item: { sku: string; owned: boolean };
  events: GamificationEvent[];
  purchasedAt: string | null;
  gamification?: GamificationSnapshot | null;
}


interface RawQuestItem {
  id?: string;
  code: string;
  weight: number;
  done: number;
  target: number;
  href?: string | null;
  titleKey: string;
  sort?: number;
}

interface RawGamificationDay {
  id?: string;
  date: string;
  tier: string;
  setCode: DaySetCode;
  threshold: number;
  weightDone: number;
  state: DayState;
  resultSeen: boolean;
  closedAt?: string | null;
  fullAt?: string | null;
  resultSeenAt?: string | null;
  items: RawQuestItem[];
  
  result?: DayResult | null;
}

interface RawGamificationProfile {
  xp: number;
  level: number;
  levelXp: number;
  levelXpToNext?: number | null;
  pebbles: number;
  streak: number;
  streakBest: number;
  trainingDays30: number;
  tier: string;
  timezone?: string;
  lastTrainingDate?: string | null;
  
  title?: string | null;
}

interface RawTrial {
  active: boolean;
  daysUsed: number;
  daysTotal: number;
  startedOn?: string | null;
  finishedOn?: string | null;
}

interface RawSnapshot {
  day: RawGamificationDay;
  profile: RawGamificationProfile;
  trial: RawTrial;
}

interface RawAchievement {
  code: string;
  category?: string;
  target: number;
  progress: number;
  unlockedAt?: string | null;
  xpReward: number;
  pebbleReward: number;
  titleKey?: string;
  
  title?: string | null;
  description?: string | null;
  color?: string | null;
}

interface RawShopItem {
  sku: string;
  category: string;
  price: number;
  owned: boolean;
  asset?: string | null;
  titleKey?: string;
  sort?: number;
  
  title?: string | null;
  description?: string | null;
  color?: string | null;
}

interface RawPurchase {
  purchaseId?: string;
  pebbles: number;
  item: { sku: string; owned: boolean };
  events?: GamificationEvent[];
  purchasedAt?: string;
  
  gamification?: RawSnapshot | null;
}

function questOf(raw: RawQuestItem): QuestItem {
  return {
    id: raw.id,
    code: raw.code as QuestCode,
    weight: raw.weight,
    done: raw.done,
    target: raw.target,
    href: raw.href,
    titleKey: raw.titleKey,
    sort: raw.sort,
  };
}

function dayOf(raw: RawGamificationDay): GamificationDay {
  return {
    id: raw.id,
    date: raw.date,
    tier: raw.tier as Tier,
    setCode: raw.setCode,
    threshold: raw.threshold,
    state: raw.state,
    weightDone: raw.weightDone,
    resultSeen: raw.resultSeen,
    closedAt: raw.closedAt ?? null,
    fullAt: raw.fullAt ?? null,
    resultSeenAt: raw.resultSeenAt ?? null,
    items: raw.items.map(questOf),
    result: raw.result ?? null,
  };
}

function snapshotOf(raw: RawSnapshot): GamificationSnapshot {
  return {
    day: dayOf(raw.day),
    profile: {
      ...raw.profile,
      tier: raw.profile.tier as Tier,
      levelXpToNext: raw.profile.levelXpToNext ?? null,
    },
    trial: {
      active: raw.trial.active,
      daysUsed: raw.trial.daysUsed,
      daysTotal: raw.trial.daysTotal,
      startedOn: raw.trial.startedOn ?? null,
      finishedOn: raw.trial.finishedOn ?? null,
    },
  };
}

function achievementOf(raw: RawAchievement): Achievement {
  const unlockedAt = raw.unlockedAt ?? null;
  return {
    code: raw.code,
    category: raw.category ?? null,
    done: raw.progress,
    target: raw.target,
    unlocked: unlockedAt !== null,
    unlockedAt,
    xp: raw.xpReward,
    pebbles: raw.pebbleReward,
    titleKey: raw.titleKey ?? null,
    title: raw.title ?? null,
    description: raw.description ?? null,
    color: raw.color ?? null,
  };
}

function shopItemOf(raw: RawShopItem): ShopItem {
  return {
    sku: raw.sku,
    category: raw.category as ShopCategory,
    price: raw.price,
    owned: raw.owned,
    titleKey: raw.titleKey ?? null,
    asset: raw.asset ?? null,
    sort: raw.sort,
    title: raw.title ?? null,
    description: raw.description ?? null,
    color: raw.color ?? null,
  };
}

function purchaseOf(raw: RawPurchase): PurchaseResponse {
  return {
    purchaseId: raw.purchaseId ?? null,
    pebbles: raw.pebbles,
    item: { sku: raw.item.sku, owned: raw.item.owned },
    events: raw.events ?? [],
    purchasedAt: raw.purchasedAt ?? null,
    gamification: raw.gamification ? snapshotOf(raw.gamification) : null,
  };
}


function idempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export const gamificationApi = {
  async get(): Promise<GamificationSnapshot> {
    return snapshotOf(await request<RawSnapshot>('/me/gamification'));
  },

  async achievements(): Promise<AchievementsResponse> {
    const raw = await request<{ items: RawAchievement[] }>('/me/gamification/achievements');
    const items = raw.items.map(achievementOf);
    return {
      items,
      unlockedCount: items.filter((item) => item.unlocked).length,
      totalCount: items.length,
    };
  },

  async shop(): Promise<ShopResponse> {
    const raw = await request<{ pebbles: number; items: RawShopItem[] }>('/shop/items');
    return { pebbles: raw.pebbles, items: raw.items.map(shopItemOf) };
  },

  async purchase(sku: string): Promise<PurchaseResponse> {
    return purchaseOf(
      await request<RawPurchase>('/shop/purchase', {
        method: 'POST',
        body: { sku },
        headers: { 'Idempotency-Key': idempotencyKey() },
      }),
    );
  },

  async markResultSeen(): Promise<GamificationSnapshot> {
    return snapshotOf(
      await request<RawSnapshot>('/me/gamification/day/result-seen', { method: 'POST' }),
    );
  },
};
