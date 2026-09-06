import { request } from '@/lib/api';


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
    return request<AuthTokens>('/auth/login', { method: 'POST', body: input });
  },

  async register(input: RegisterInput): Promise<AuthTokens> {
    return request<AuthTokens>('/auth/register', { method: 'POST', body: input });
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    return request<AuthTokens>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
    });
  },

  async me(accessToken: string): Promise<User> {
    return request<User>('/me', { token: accessToken });
  },
};
