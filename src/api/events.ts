import type { Position } from '@/api/session';
import { request } from '@/lib/api';


export type EventStatus = 'UPCOMING' | 'ACTIVE' | 'FINISHED' | 'CANCELLED';


export type EventTier = 'FREE' | 'LITE' | 'PRO';


export type EventLevelState = 'LOCKED' | 'AVAILABLE' | 'COMPLETED' | 'LIMIT_REACHED';


export type EventLevelType = 'TASK' | 'BOT';


export type EventRewardState = 'LOCKED' | 'GRANTED';


export type EventRewardType = 'PIECE_SET' | 'BOARD_THEME' | 'BADGE' | 'COSMETIC' | 'TITLE';

export interface EventAccess {
  tier: EventTier;
  note?: string | null;
}

export interface EventDaily {
  limit: number;
  completedToday: number;
  remaining: number;
  resetsAt: string;
}

export interface EventReward {
  id: string;
  requiredLevels: number;
  isMain: boolean;
  type: EventRewardType;
  title: string;
  description: string;
  previewUrl: string;
  state: EventRewardState;
  grantedAt: string | null;
  payload: Record<string, string>;
}

export interface EventRewardStateValue {
  rewardId: string;
  state: EventRewardState;
  requiredLevels: number;
}

export interface EventProgress {
  eventId: string;
  levelsCompleted: number;
  levelsTotal: number;
  percent: number;
  currentLevelId: string | null;
  completedLevelIds: string[];
  daily: EventDaily;
  rewardStates: EventRewardStateValue[];
  startedAt: string;
  completedAt: string | null;
}

export interface EventMyResult {
  status: 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
  levelsCompleted: number;
  levelsTotal: number;
  completed: boolean;
  rewardCount: number;
}


export interface EventSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: EventStatus;
  startsAt: string;
  endsAt: string;
  access: EventAccess;
  locked: boolean;
  backgroundUrl: string | null;
  levelsTotal: number;
  levelsCompleted: number | null;
  progressPercent: number | null;
  daily: EventDaily | null;
  currentLevelId: string | null;
  rewardPreview: EventReward | null;
  myResult: EventMyResult | null;
}

export interface EventListResponse {
  upcoming: EventSummary[];
  active: EventSummary[];
  history: EventSummary[];
  nextCursor: string | null;
}


export interface EventLevelSummary {
  id: string;
  index: number;
  title: string;
  type: EventLevelType;
  state: EventLevelState;
  iconUrl: string | null;
  access: EventAccess;
}

export interface EventBotEngine {
  skill: number;
  depth: number;
  movetimeMs: number;
}

export interface EventBot {
  id: string;
  name: string;
  avatarUrl: string | null;
  rating: number;
  
  engine: EventBotEngine;
}


export interface EventAssets {
  backgroundUrl?: string | null;
  boardImageUrl?: string | null;
  pieceSetImageUrl?: string | null;
  mapDotsImageUrl?: string | null;
}


export interface EventHints {
  allowed: number;
  moveHint?: string | null;
}


export type EventCompletionPolicy = 'COMPLETE' | 'RETRY';

export interface EventOutcomeRewards {
  win?: EventCompletionPolicy;
  draw?: EventCompletionPolicy;
  loss?: EventCompletionPolicy;
}


export interface EventLevelPayload {
  kind: EventLevelType;
  fen?: string | null;
  userColor?: 'white' | 'black' | null;
  hints?: EventHints;
  showSolution?: boolean | null;
  bot?: EventBot;
  winCondition?: 'MATE' | 'WIN' | 'SCORE';
  rewards?: EventOutcomeRewards;
  scoreTarget?: number | null;
}


export interface EventLevel {
  id: string;
  eventId: string;
  index: number;
  title: string;
  type: EventLevelType;
  intro?: string | null;
  attemptId: string;
  payload: EventLevelPayload;
}

export interface EventSolution {
  moves: string[];
  alternatives?: string[][];
}

export interface EventSolutionResponse {
  attemptId: string;
  levelState: 'COMPLETED' | 'RETRY';
  solution: EventSolution;
}

export type EventHistoryStatus = 'IN_PROGRESS' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';

export interface EventHistoryAttempt {
  attemptId: string;
  outcome: 'WIN' | 'LOSS' | 'DRAW' | 'SKIPPED' | 'SOLUTION_VIEWED';
  durationMs?: number | null;
  hintsUsed: number;
  solutionViewed: boolean;
  moves?: string[];
}

export interface EventHistoryLevel {
  levelId: string;
  index: number;
  title: string;
  type: EventLevelType;
  state: EventLevelState;
  completedAt?: string | null;
  attemptsCount: number;
  lastAttempt?: EventHistoryAttempt;
}

export interface EventHistoryResponse {
  event: EventSummary;
  eventId: string;
  status: EventHistoryStatus;
  completed: boolean;
  startedAt?: string | null;
  completedAt?: string | null;
  levelsCompleted: number;
  levelsTotal: number;
  rewards: EventReward[];
  levels: EventHistoryLevel[];
}


export interface EventLevelDetail extends EventLevelSummary {
  eventId: string;
  intro: string;
  
  position: Position | null;
  bot: EventBot | null;
  winCondition: 'MATE' | 'WIN' | 'SCORE' | null;
}

export interface EventDetail extends EventSummary {
  description: string;
  durationDays: number;
  dailyLimit: number;
  levels: EventLevelSummary[];
  rewards: EventReward[];
  progress: EventProgress | null;
}


export interface EventLevelStart {
  attemptId: string;
  level: EventLevelDetail;
}

export interface EventResultRequest {
  outcome: 'WIN' | 'LOSS' | 'DRAW' | 'SKIPPED';
  moves: string[];
  hintsUsed: number;
  durationMs: number;
}

export interface EventResultResponse {
  accepted: boolean;
  levelState: 'COMPLETED' | 'RETRY';
  progress: EventProgress;
  nextLevelId: string | null;
  nextLevelState: EventLevelState | null;
  eventCompleted: boolean;
  daily: EventDaily;
  rewardsGranted: EventReward[];
}


export const eventsApi = {
  list(): Promise<EventListResponse> {
    return request<EventListResponse>('/events');
  },

  get(id: string): Promise<EventDetail> {
    return request<EventDetail>(`/events/${id}`);
  },

  
  startLevel(eventId: string, levelId: string): Promise<EventLevelStart> {
    return request<EventLevelStart>(`/events/${eventId}/levels/${levelId}/start`, {
      method: 'POST',
    });
  },

  
  submitResult(
    eventId: string,
    attemptId: string,
    body: EventResultRequest,
  ): Promise<EventResultResponse> {
    return request<EventResultResponse>(`/events/${eventId}/attempts/${attemptId}/result`, {
      method: 'POST',
      body,
    });
  },

  
  solution(eventId: string, attemptId: string): Promise<EventSolutionResponse> {
    return request<EventSolutionResponse>(`/events/${eventId}/attempts/${attemptId}/solution`, {
      method: 'POST',
    });
  },

  
  history(eventId: string): Promise<EventHistoryResponse> {
    return request<EventHistoryResponse>(`/events/${eventId}/history`);
  },
};
