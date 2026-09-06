import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { effectiveMockTier } from '@/mocks/billing-db';
import type {
  AuthTokens,
  LoginInput,
  RegisterInput,
  Tier,
  User,
} from '@/api/auth';



interface MockUser extends User {}

const SEED_USERS: MockUser[] = [
  {
    id: 'dd6146ad-4344-4893-b123-a5051e15102b',
    email: 'lite@chess.local',
    displayName: 'Лайт Игрок',
    tier: 'LITE',
    trainingRating: 1500,
    ratedPositionsCount: 12,
  },
  {
    id: '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a',
    email: 'pro-student@chess.local',
    displayName: 'Pro Студент',
    tier: 'PRO',
    trainingRating: 1500,
    ratedPositionsCount: 5,
  },
  {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'editor@chess.local',
    displayName: 'Контент-редактор',
    tier: 'PRO',
    trainingRating: 1600,
    ratedPositionsCount: 8,
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    email: 'coach@chess.local',
    displayName: 'Тренер',
    tier: 'PRO',
    trainingRating: 1700,
    ratedPositionsCount: 10,
  },
  {
    
    id: '33333333-3333-4333-8333-333333333333',
    email: 'free@chess.local',
    displayName: 'Свободный Игрок',
    tier: 'FREE',
    trainingRating: 1200,
    ratedPositionsCount: 0,
  },
];


const SEED_PASSWORD = 'password123';


const registeredUsers: MockUser[] = [];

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

function tokensFor(user: MockUser): AuthTokens {
  return {
    accessToken: accessTokenFor(user.id),
    refreshToken: refreshTokenFor(user.id),
    userId: user.id,
  };
}

function toUserView(user: MockUser): User {
  const { ...rest } = user;
  return rest;
}

function unauthorized(): never {
  throw new ApiError('Unauthorized', HTTP_STATUS.UNAUTHORIZED);
}

export const authMock = {
  async login(input: LoginInput): Promise<AuthTokens> {
    const user = findByEmail(input.email);
    if (!user || input.password !== SEED_PASSWORD) {
      unauthorized();
    }
    return tokensFor(user!);
  },

  async register(input: RegisterInput): Promise<AuthTokens> {
    if (findByEmail(input.email)) {
      throw new ApiError('Email already registered', HTTP_STATUS.CONFLICT, 'email_exists');
    }
    const user: MockUser = {
      id: crypto.randomUUID(),
      email: input.email.trim().toLowerCase(),
      displayName: input.displayName?.trim() || undefined,
      tier: 'FREE' satisfies Tier,
      trainingRating: 1200,
      ratedPositionsCount: 0,
    };
    registeredUsers.push(user);
    return tokensFor(user);
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const userId = refreshToken.replace(/^refresh\./, '');
    const user = findById(userId);
    if (!user || refreshToken !== refreshTokenFor(user.id)) {
      unauthorized();
    }
    return tokensFor(user!);
  },

  async me(accessToken: string): Promise<User> {
    const userId = accessToken.replace(/^access\./, '');
    const user = findById(userId);
    if (!user || accessToken !== accessTokenFor(user.id)) {
      unauthorized();
    }
    
    
    const view = toUserView(user!);
    return { ...view, tier: effectiveMockTier(view.tier, user!.id) };
  },
};
