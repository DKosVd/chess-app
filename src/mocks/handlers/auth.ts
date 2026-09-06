import { http, HttpResponse } from 'msw';
import type { Tier, User } from '@/api/auth';
import { HTTP_STATUS } from '@/constants';



interface MockUser {
  id: string;
  email: string;
  displayName?: string;
  password: string;
  tier: Tier;
  trainingRating: number;
  ratedPositionsCount: number;
}

const SEED_USERS: MockUser[] = [
  {
    id: 'dd6146ad-4344-4893-b123-a5051e15102b',
    email: 'lite@chess.local',
    displayName: 'Лайт Игрок',
    password: 'password123',
    tier: 'LITE',
    trainingRating: 1500,
    ratedPositionsCount: 12,
  },
  {
    id: '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a',
    email: 'pro-student@chess.local',
    displayName: 'Pro Студент',
    password: 'password123',
    tier: 'PRO',
    trainingRating: 1500,
    ratedPositionsCount: 5,
  },
  {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'editor@chess.local',
    displayName: 'Контент-редактор',
    password: 'password123',
    tier: 'PRO',
    trainingRating: 1600,
    ratedPositionsCount: 8,
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    email: 'coach@chess.local',
    displayName: 'Тренер',
    password: 'password123',
    tier: 'PRO',
    trainingRating: 1700,
    ratedPositionsCount: 10,
  },
  {
    
    id: '33333333-3333-4333-8333-333333333333',
    email: 'free@chess.local',
    displayName: 'Свободный Игрок',
    password: 'password123',
    tier: 'FREE',
    trainingRating: 1200,
    ratedPositionsCount: 0,
  },
];

const registeredUsers: MockUser[] = [];


const tierOverrideByUser = new Map<string, Tier>();

function userStore(): MockUser[] {
  return [...SEED_USERS, ...registeredUsers];
}

function findByEmail(email: string): MockUser | undefined {
  const normalized = email.trim().toLowerCase();
  return userStore().find((u) => u.email.toLowerCase() === normalized);
}

function findById(id: string): MockUser | undefined {
  return userStore().find((u) => u.id === id);
}

function accessTokenFor(userId: string): string {
  return `access.${userId}`;
}

function refreshTokenFor(userId: string): string {
  return `refresh.${userId}`;
}

function toView(user: MockUser): User {
  const { password: _password, ...rest } = user;
  return rest;
}

function toTokens(user: MockUser) {
  return {
    accessToken: accessTokenFor(user.id),
    refreshToken: refreshTokenFor(user.id),
    userId: user.id,
  };
}


export function effectiveMockTier(userId: string, seedTier: Tier): Tier {
  return tierOverrideByUser.get(userId) ?? seedTier;
}


export function setMockTier(userId: string, tier: Tier): void {
  tierOverrideByUser.set(userId, tier);
}


export function clearMockTier(userId: string): void {
  tierOverrideByUser.delete(userId);
}


export function seedTierOf(userId: string): Tier | null {
  return findById(userId)?.tier ?? null;
}


export function userIdFromBearer(request: Request): string | null {
  const auth = request.headers.get('authorization') ?? '';
  const match = /^Bearer access\.([0-9a-fA-F-]+)$/.exec(auth.trim());
  return match ? match[1] : null;
}

function jsonError(status: number, detail: string) {
  return HttpResponse.json({ detail }, { status });
}

export const authHandlers = [
  http.post('/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };
    const user = findByEmail(body.email ?? '');
    if (!user || user.password !== body.password) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    return HttpResponse.json(toTokens(user));
  }),

  http.post('/api/v1/auth/register', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
      displayName?: string;
    };
    const email = (body.email ?? '').trim().toLowerCase();
    if (!email || !body.password) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Email and password are required');
    }
    if (findByEmail(email)) {
      return jsonError(HTTP_STATUS.CONFLICT, 'Email already registered');
    }
    const user: MockUser = {
      id: uuid(),
      email,
      password: body.password,
      displayName: body.displayName?.trim() || undefined,
      tier: 'FREE',
      trainingRating: 1200,
      ratedPositionsCount: 0,
    };
    registeredUsers.push(user);
    return HttpResponse.json(toTokens(user));
  }),

  http.post('/api/v1/auth/refresh', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { refreshToken?: string };
    const token = body.refreshToken ?? '';
    const userId = /^refresh\.([0-9a-fA-F-]+)$/.exec(token)?.[1];
    const user = userId ? findById(userId) : undefined;
    if (!user || token !== refreshTokenFor(user.id)) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    return HttpResponse.json(toTokens(user));
  }),

  http.get('/api/v1/me', ({ request }) => {
    const userId = userIdFromBearer(request);
    const user = userId ? findById(userId) : undefined;
    if (!user) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    return HttpResponse.json({ ...toView(user), tier: effectiveMockTier(user.id, user.tier) });
  }),
];


export function uuid(): string {
  try {
    return globalThis.crypto.randomUUID();
  } catch {
    return `mock-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
