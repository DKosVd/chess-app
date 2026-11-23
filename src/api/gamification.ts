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
  code: QuestCode;
  
  weight: number;
  done: number;
  target: number;
  
  href: string;
  
  titleKey: string;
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
  date: string;
  tier: Tier;
  setCode: DaySetCode;
  threshold: number;
  state: DayState;
  
  weightDone: number;
  resultSeen: boolean;
  items: QuestItem[];
  result: DayResult | null;
}


export interface GamificationProfile {
  xp: number;
  level: number;
  
  levelXp: number;
  
  levelXpToNext: number;
  pebbles: number;
  streak: number;
  streakBest: number;
  trainingDays30: number;
  tier: Tier;
  title?: string | null;
}

export interface Trial {
  active: boolean;
  daysUsed: number;
  daysTotal: number;
  finishedOn: string | null;
}


export interface GamificationSnapshot {
  profile: GamificationProfile;
  trial: Trial;
  day: GamificationDay;
}

export interface Achievement {
  code: string;
  title: string;
  description: string;
  
  color: string;
  xp: number;
  pebbles: number;
  done: number;
  target: number;
  unlocked: boolean;
  unlockedAt: string | null;
  sort: number;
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
  title: string;
  description: string;
  price: number;
  color: string;
  owned: boolean;
  ownedAt: string | null;
}

export interface ShopResponse {
  pebbles: number;
  items: ShopItem[];
}

export type GamificationEvent =
  | { type: 'QUEST_PROGRESS'; code: QuestCode; done: number; target: number }
  | { type: 'DAY_CLOSED'; state: 'closed' | 'full'; streak: number; xp: number }
  | { type: 'LEVEL_UP'; level: number }
  | { type: 'ACHIEVEMENT_UNLOCKED'; code: string; xp: number; pebbles: number }
  | { type: 'PURCHASE'; sku: string; price: number };

export interface PurchaseResponse {
  item: ShopItem;
  pebbles: number;
  gamification: GamificationSnapshot;
  events: GamificationEvent[];
}

export const gamificationApi = {
  get(): Promise<GamificationSnapshot> {
    return request<GamificationSnapshot>('/gamification');
  },

  achievements(): Promise<AchievementsResponse> {
    return request<AchievementsResponse>('/achievements');
  },

  shop(): Promise<ShopResponse> {
    return request<ShopResponse>('/shop/items');
  },

  purchase(sku: string): Promise<PurchaseResponse> {
    return request<PurchaseResponse>('/shop/purchase', {
      method: 'POST',
      body: { sku },
    });
  },

  markResultSeen(): Promise<GamificationSnapshot> {
    return request<GamificationSnapshot>('/gamification/result-seen', { method: 'POST' });
  },
};
