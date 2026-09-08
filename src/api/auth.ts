import { request } from '@/lib/api';


export type Tier = 'FREE' | 'LITE' | 'PRO';


export interface AuthSession {
  userId: string;
}


export interface User {
  id: string;
  email: string;
  displayName?: string;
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
  
  async login(input: LoginInput): Promise<AuthSession> {
    return request<AuthSession>('/auth/login', { method: 'POST', body: input });
  },

  
  async register(input: RegisterInput): Promise<AuthSession> {
    return request<AuthSession>('/auth/register', { method: 'POST', body: input });
  },

  
  async me(): Promise<User> {
    return request<User>('/me');
  },

  
  async logout(): Promise<void> {
    await request<void>('/auth/logout', { method: 'POST' });
  },
};
