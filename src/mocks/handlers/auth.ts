import { http, HttpResponse } from 'msw';
import type { Tier } from '@/api/auth';
import type { BoardSettingsDto } from '@/api/profile';
import { HTTP_STATUS } from '@/constants';
import { uuid } from '@/mocks/uuid';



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


const boardSettingsByUser = new Map<string, BoardSettingsDto>();


let activeUserId: string | null = null;

export function getActiveUserId(): string | null {
  return activeUserId;
}

function setActiveSession(userId: string | null): void {
  activeUserId = userId;
}

function defaultBoardSettings(): BoardSettingsDto {
  return { boardTheme: 1, pieceSet: 1, flipBoard: false, showCoordinates: true };
}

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

function toView(user: MockUser) {
  return { id: user.id, email: user.email, displayName: user.displayName ?? null };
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


export function boardSettingsOf(userId: string): BoardSettingsDto {
  return boardSettingsByUser.get(userId) ?? defaultBoardSettings();
}

export function setBoardSettings(userId: string, settings: BoardSettingsDto): void {
  boardSettingsByUser.set(userId, settings);
}


function userIdFromCookie(request: Request): string | null {
  const cookie = request.headers.get('cookie') ?? '';
  const match = /(?:^|;\s*)access_token=mock\.([0-9a-fA-F-]+)/.exec(cookie);
  return match ? match[1] : null;
}


export function userIdFromBearer(request: Request): string | null {
  const fromCookie = userIdFromCookie(request);
  if (fromCookie) return fromCookie;
  if (activeUserId) return activeUserId;
  const auth = request.headers.get('authorization') ?? '';
  const match = /^Bearer access\.([0-9a-fA-F-]+)$/.exec(auth.trim());
  return match ? match[1] : null;
}

function sessionCookie(userId: string): string {
  
  return `access_token=mock.${userId}; Path=/; SameSite=Lax; Max-Age=1800`;
}

function clearSessionCookie(): string {
  return 'access_token=; Path=/; Max-Age=0';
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
    setActiveSession(user.id);
    return HttpResponse.json(
      { userId: user.id },
      { headers: { 'Set-Cookie': sessionCookie(user.id) } },
    );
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
    setActiveSession(user.id);
    return HttpResponse.json(
      { userId: user.id },
      { headers: { 'Set-Cookie': sessionCookie(user.id) } },
    );
  }),

  http.post('/api/v1/auth/logout', () => {
    setActiveSession(null);
    return new HttpResponse(null, {
      status: 204,
      headers: { 'Set-Cookie': clearSessionCookie() },
    });
  }),

  http.get('/api/v1/me', ({ request }) => {
    const userId = userIdFromBearer(request);
    const user = userId ? findById(userId) : undefined;
    if (!user) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    return HttpResponse.json(toView(user));
  }),

  http.get('/api/v1/profile', ({ request }) => {
    const userId = userIdFromBearer(request);
    const user = userId ? findById(userId) : undefined;
    if (!user) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    return HttpResponse.json({
      tier: effectiveMockTier(user.id, user.tier),
      trainingRating: user.trainingRating,
      ratingDeviation: 350,
      ratingVolatility: 0.06,
      ratedPositionsCount: user.ratedPositionsCount,
      ratingGroupId: null,
      groupCode: null,
      boardSettings: boardSettingsOf(user.id),
      categories: [],
      themes: [],
      trackedThemeIds: [],
      
      drills: [
        { kind: 'EVAL', rating: 1500, deviation: 350, volatility: 0.06, games: 0 },
        { kind: 'GUESS', rating: 1500, deviation: 350, volatility: 0.06, games: 0 },
        { kind: 'QUIET', rating: 1500, deviation: 350, volatility: 0.06, games: 0 },
        { kind: 'STORM', rating: 1500, deviation: 350, volatility: 0.06, games: 0 },
      ],
      puzzleRating: 1500,
      puzzleRatingDeviation: 350,
      puzzleGames: 0,
    });
  }),
];
