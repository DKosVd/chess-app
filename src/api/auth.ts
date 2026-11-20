import { HTTP_STATUS } from '@/constants';
import { ApiError, request } from '@/lib/api';


export type Tier = 'FREE' | 'LITE' | 'PRO';


export interface AuthSession {
  userId: string;
  mfaRequired?: boolean;
  challengeId?: string | null;
}

export interface VerifyTwoFactorInput {
  challengeId: string;
  code: string;
}

export interface ResendTwoFactorInput {
  challengeId: string;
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

  
  async verifyTwoFactor(input: VerifyTwoFactorInput): Promise<AuthSession> {
    return request<AuthSession>('/auth/2fa/verify', { method: 'POST', body: input });
  },

  
  async resendTwoFactor(input: ResendTwoFactorInput): Promise<void> {
    await request<void>('/auth/2fa/resend', { method: 'POST', body: input });
  },

  
  async register(input: RegisterInput): Promise<AuthSession> {
    return request<AuthSession>('/auth/register', { method: 'POST', body: input });
  },

  
  async me(): Promise<User> {
    const me = await request<User>('/me');
    if (!me || typeof me.id !== 'string' || me.id === '') {
      
      throw new ApiError('unexpected_content', HTTP_STATUS.OK);
    }
    return me;
  },

  
  async logout(): Promise<void> {
    await request<void>('/auth/logout', { method: 'POST' });
  },

  
  async deleteAccount(): Promise<void> {
    await request<void>('/account/delete', { method: 'POST', body: { confirm: true } });
  },
};
