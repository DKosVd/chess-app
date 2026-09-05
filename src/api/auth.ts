import { request, USE_MOCKS } from '@/lib/api';
import { authMock } from '@/mocks/auth-mock';


export type Tier = 'FREE' | 'LITE' | 'PRO';


export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  userId: string;
}


export interface User {
  id: string;
  email: string;
  displayName?: string;
  tier: Tier;
  trainingRating: number;
  ratedPositionsCount: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  displayName?: string;
}

export const authApi = {
  async login(input: LoginInput): Promise<AuthTokens> {
    return USE_MOCKS
      ? authMock.login(input)
      : request<AuthTokens>('/auth/login', { method: 'POST', body: input });
  },

  async register(input: RegisterInput): Promise<AuthTokens> {
    return USE_MOCKS
      ? authMock.register(input)
      : request<AuthTokens>('/auth/register', { method: 'POST', body: input });
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    return USE_MOCKS
      ? authMock.refresh(refreshToken)
      : request<AuthTokens>('/auth/refresh', {
          method: 'POST',
          body: { refreshToken },
        });
  },

  async me(accessToken: string): Promise<User> {
    return USE_MOCKS
      ? authMock.me(accessToken)
      : request<User>('/me', { token: accessToken });
  },
};
