import { http, HttpResponse } from 'msw';
import type { Tier } from '@/api/auth';
import {
  BOARD_PIECE_SET_NUMBER,
  BOARD_THEME_NUMBER,
  type BoardSettingsDto,
  type InventoryResponse,
  type ProfileResponse,
  type PuzzleMixStrategy,
} from '@/api/profile';
import { HTTP_STATUS } from '@/constants';
import { categoryRatingsOf } from '@/mocks/data/category-ratings';
import { SEED_USERS, type MockUser } from '@/mocks/data/users';
import { drillStats } from '@/mocks/state/drills';
import { mixStrategyOf, setMixStrategy } from '@/mocks/state/puzzle-mix';
import { puzzleProfile } from '@/mocks/state/puzzles';
import { EDITORIAL_THEMES, setTrackedThemes, trackedThemeIds } from '@/mocks/state/tracked-themes';
import { uuid } from '@/mocks/uuid';





const registeredUsers: MockUser[] = [];


const tierOverrideByUser = new Map<string, Tier>();


const passwordByUser = new Map<string, string>();


const resetTokens = new Map<string, { userId: string; expiresAt: number }>();


interface PersonalData {
  gender?: string | null;
  birthDate?: string | null;
  lastName?: string | null;
  firstName?: string | null;
  middleName?: string | null;
  personalDataConsent?: boolean | null;
  advertisingConsent?: boolean | null;
  promotionConsent?: boolean | null;
}

const personalByUser = new Map<string, PersonalData>();

export const MOCK_RESET_TOKEN = 'reset-token';


const boardSettingsByUser = new Map<string, BoardSettingsDto>();


function emptyInventory(): InventoryResponse {
  return { pieceSets: [], boardThemes: [], badges: [], titles: [] };
}



export const MOCK_TWO_FACTOR_CODE = '123456';

interface MfaChallenge {
  userId: string;
  code: string;
  expiresAt: number;
  used: boolean;
}

const mfaChallenges = new Map<string, MfaChallenge>();


function issueChallenge(userId: string): string {
  const challengeId = uuid();
  mfaChallenges.set(challengeId, {
    userId,
    code: MOCK_TWO_FACTOR_CODE,
    expiresAt: Date.now() + 10 * 60_000,
    used: false,
  });
  return challengeId;
}

let activeUserId: string | null = null;

let ignoreCookieSession = false;

export function getActiveUserId(): string | null {
  return activeUserId;
}

function setActiveSession(userId: string | null): void {
  activeUserId = userId;
  if (userId) ignoreCookieSession = false;
}


export function setActiveMockUser(userId: string | null): void {
  setActiveSession(userId);
}


let defaultSessionUserId: string | null = null;
let defaultSessionMuted = false;

export function setDefaultMockSession(userId: string | null): void {
  defaultSessionUserId = userId;
  defaultSessionMuted = false;
}


export function resetAuthState(): void {
  registeredUsers.length = 0;
  tierOverrideByUser.clear();
  passwordByUser.clear();
  resetTokens.clear();
  personalByUser.clear();
  boardSettingsByUser.clear();
  mfaChallenges.clear();
  const lite = findByEmail('lite@chess.local');
  if (lite)
    resetTokens.set(MOCK_RESET_TOKEN, { userId: lite.id, expiresAt: Date.now() + 3600_000 });
  setActiveSession(null);
  
  defaultSessionUserId = null;
  defaultSessionMuted = false;
  ignoreCookieSession = true;
}

function defaultBoardSettings(): BoardSettingsDto {
  return {
    boardTheme: 1,
    pieceSet: 1,
    flipBoard: false,
    showCoordinates: true,
  };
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

function passwordOf(user: MockUser): string {
  return passwordByUser.get(user.id) ?? user.password;
}


function ageOf(birthDate: string): number | null {
  const born = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(born.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - born.getFullYear();
  const beforeBirthday =
    today.getMonth() < born.getMonth() ||
    (today.getMonth() === born.getMonth() && today.getDate() < born.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 ? age : null;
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
  
  
  if (!ignoreCookieSession && fromCookie && findById(fromCookie)) return fromCookie;
  if (activeUserId) return activeUserId;
  const auth = request.headers.get('authorization') ?? '';
  const match = /^Bearer access\.([0-9a-fA-F-]+)$/.exec(auth.trim());
  if (match) return match[1];
  
  if (defaultSessionUserId && !defaultSessionMuted) return defaultSessionUserId;
  return null;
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


const PALETTES: number[] = Object.values(BOARD_THEME_NUMBER);
const PIECE_SETS: number[] = Object.values(BOARD_PIECE_SET_NUMBER);

const DEFAULT_PALETTE = BOARD_THEME_NUMBER.slate;
const DEFAULT_PIECE_SET = BOARD_PIECE_SET_NUMBER.default;


function normalizeBoardSettings(body: Partial<BoardSettingsDto>): BoardSettingsDto {
  const boardTheme = Number(body.boardTheme);
  const pieceSet = Number(body.pieceSet);
  const settings: BoardSettingsDto = {
    boardTheme: PALETTES.includes(boardTheme) ? boardTheme : DEFAULT_PALETTE,
    pieceSet: PIECE_SETS.includes(pieceSet) ? pieceSet : DEFAULT_PIECE_SET,
    flipBoard: body.flipBoard === true,
    showCoordinates: body.showCoordinates === true,
  };
  
  
  if (body.pieceSetId !== undefined) {
    settings.pieceSetId = typeof body.pieceSetId === 'string' ? body.pieceSetId : null;
  }
  if (body.boardThemeId !== undefined) {
    settings.boardThemeId = typeof body.boardThemeId === 'string' ? body.boardThemeId : null;
  }
  return settings;
}


const MIX_STRATEGIES: readonly PuzzleMixStrategy[] = ['WEAKEST', 'ROUND_ROBIN'];

function isMixStrategy(value: unknown): value is PuzzleMixStrategy {
  return MIX_STRATEGIES.includes(value as PuzzleMixStrategy);
}


export function buildProfileResponse(userId: string): ProfileResponse {
  const user = findById(userId) as MockUser;
  const personal = personalByUser.get(user.id) ?? {};
  const fullName =
    [personal.lastName, personal.firstName, personal.middleName]
      .filter((part): part is string => Boolean(part))
      .join(' ') ||
    user.displayName ||
    null;
  const age = personal.birthDate ? ageOf(personal.birthDate) : null;
  return {
    tier: effectiveMockTier(user.id, user.tier),
    gender: personal.gender ?? null,
    birthDate: personal.birthDate ?? null,
    age,
    lastName: personal.lastName ?? null,
    firstName: personal.firstName ?? null,
    middleName: personal.middleName ?? null,
    fullName,
    personalDataConsent: personal.personalDataConsent ?? null,
    advertisingConsent: personal.advertisingConsent ?? null,
    promotionConsent: personal.promotionConsent ?? null,
    
    
    ratedPositionsCount: user.ratedPositionsCount,
    ratingGroupId: null,
    groupCode: null,
    boardSettings: boardSettingsOf(user.id),
    puzzleMixStrategy: mixStrategyOf(user.id),
    inventory: emptyInventory(),
    categories: categoryRatingsOf(user.trainingRating),
    themes: [...EDITORIAL_THEMES],
    trackedThemeIds: trackedThemeIds(user.id),
    
    drills: drillStats(user.id),
    ...puzzleProfile(user.id),
  };
}

export const authHandlers = [
  http.post('/api/v1/auth/login', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };
    const user = findByEmail(body.email ?? '');
    if (!user || passwordOf(user) !== body.password) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    
    if (user.email === 'mfa@chess.local') {
      return HttpResponse.json({
        userId: user.id,
        mfaRequired: true,
        challengeId: issueChallenge(user.id),
      });
    }
    setActiveSession(user.id);
    return HttpResponse.json(
      { userId: user.id },
      { headers: { 'Set-Cookie': sessionCookie(user.id) } },
    );
  }),

  http.post('/api/v1/auth/2fa/verify', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      challengeId?: string;
      code?: string;
    };
    const challenge = body.challengeId ? mfaChallenges.get(body.challengeId) : undefined;
    if (
      !challenge ||
      challenge.used ||
      challenge.expiresAt <= Date.now() ||
      challenge.code !== body.code
    ) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired code');
    }
    challenge.used = true;
    setActiveSession(challenge.userId);
    return HttpResponse.json(
      { userId: challenge.userId },
      { headers: { 'Set-Cookie': sessionCookie(challenge.userId) } },
    );
  }),

  http.post('/api/v1/auth/2fa/resend', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { challengeId?: string };
    const challenge = body.challengeId ? mfaChallenges.get(body.challengeId) : undefined;
    if (!challenge || challenge.used || challenge.expiresAt <= Date.now()) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired challenge');
    }
    challenge.code = MOCK_TWO_FACTOR_CODE;
    challenge.expiresAt = Date.now() + 10 * 60_000;
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/v1/auth/register', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
      displayName?: string;
      personalDataConsent?: boolean;
    };
    const email = (body.email ?? '').trim().toLowerCase();
    if (!email || !body.password) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Email and password are required');
    }
    if (body.personalDataConsent !== true) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Personal data consent is required');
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
    
    return HttpResponse.json({
      userId: user.id,
      mfaRequired: true,
      challengeId: issueChallenge(user.id),
    });
  }),

  http.post('/api/v1/auth/password/forgot', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { email?: string };
    const user = findByEmail(body.email ?? '');
    if (user) {
      resetTokens.set(MOCK_RESET_TOKEN, { userId: user.id, expiresAt: Date.now() + 60 * 60_000 });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/v1/auth/password/reset', async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as {
      token?: string;
      newPassword?: string;
    };
    const entry = body.token ? resetTokens.get(body.token) : undefined;
    if (!entry || entry.expiresAt <= Date.now()) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Invalid or expired reset token');
    }
    if (!body.newPassword || body.newPassword.length < 8) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Validation failed');
    }
    passwordByUser.set(entry.userId, body.newPassword);
    resetTokens.delete(body.token ?? '');
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/v1/auth/logout', () => {
    setActiveSession(null);
    
    
    defaultSessionMuted = true;
    return new HttpResponse(null, {
      status: 204,
      headers: { 'Set-Cookie': clearSessionCookie() },
    });
  }),

  http.post('/api/v1/account/delete', async ({ request }) => {
    const userId = userIdFromBearer(request);
    if (!userId) return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    const body = (await request.json().catch(() => ({}))) as { confirm?: boolean };
    
    if (body.confirm !== true) {
      return jsonError(HTTP_STATUS.BAD_REQUEST, 'Confirm is required');
    }
    
    
    setActiveSession(null);
    defaultSessionMuted = true;
    return new HttpResponse(null, {
      status: 200,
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
    return HttpResponse.json(buildProfileResponse(user.id));
  }),

  
  
  
  http.put('/api/v1/profile', async ({ request }) => {
    const userId = userIdFromBearer(request);
    const user = userId ? findById(userId) : undefined;
    if (!user) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    const body = (await request.json().catch(() => ({}))) as {
      boardSettings?: Partial<BoardSettingsDto>;
      puzzleMixStrategy?: unknown;
      gender?: string | null;
      birthDate?: string | null;
      lastName?: string | null;
      firstName?: string | null;
      middleName?: string | null;
      personalDataConsent?: boolean | null;
      advertisingConsent?: boolean | null;
      promotionConsent?: boolean | null;
    };
    if (body.boardSettings && typeof body.boardSettings === 'object') {
      setBoardSettings(user.id, normalizeBoardSettings(body.boardSettings));
    }
    if (isMixStrategy(body.puzzleMixStrategy)) {
      setMixStrategy(user.id, body.puzzleMixStrategy);
    }
    const personal = personalByUser.get(user.id) ?? {};
    personalByUser.set(user.id, {
      ...personal,
      ...(body.gender === undefined ? {} : { gender: body.gender }),
      ...(body.birthDate === undefined ? {} : { birthDate: body.birthDate }),
      ...(body.lastName === undefined ? {} : { lastName: body.lastName }),
      ...(body.firstName === undefined ? {} : { firstName: body.firstName }),
      ...(body.middleName === undefined ? {} : { middleName: body.middleName }),
      ...(body.personalDataConsent === undefined
        ? {}
        : { personalDataConsent: body.personalDataConsent }),
      ...(body.advertisingConsent === undefined
        ? {}
        : { advertisingConsent: body.advertisingConsent }),
      ...(body.promotionConsent === undefined ? {} : { promotionConsent: body.promotionConsent }),
      
      ...(body.personalDataConsent === false
        ? { advertisingConsent: false, promotionConsent: false }
        : {}),
    });
    return HttpResponse.json(buildProfileResponse(user.id));
  }),

  
  
  http.put('/api/v1/profile/tracked-themes', async ({ request }) => {
    const userId = userIdFromBearer(request);
    const user = userId ? findById(userId) : undefined;
    if (!user) {
      return jsonError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
    }
    const body = (await request.json()) as { themeIds?: unknown };
    const themeIds = Array.isArray(body.themeIds)
      ? body.themeIds.filter((id): id is string => typeof id === 'string')
      : [];
    setTrackedThemes(user.id, themeIds);
    return HttpResponse.json(buildProfileResponse(user.id));
  }),
];
