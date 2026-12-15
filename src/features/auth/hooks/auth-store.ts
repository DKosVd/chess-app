import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { authApi, type User, type VerifyTwoFactorInput } from '@/api/auth';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { queryClient } from '@/lib/query-client';
import type { LoginInput, RegisterInput } from '@/api/auth';


type AuthStatus = 'loading' | 'guest' | 'authed';


export type AuthChallengeResult =
  | { mfaRequired: true; challengeId: string }
  | { mfaRequired: false };

interface AuthStoreState {
  status: AuthStatus;
  user: User | null;
  login: (input: LoginInput) => Promise<AuthChallengeResult>;
  verifyTwoFactor: (input: VerifyTwoFactorInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<AuthChallengeResult>;
  logout: () => Promise<void>;
}


async function establishSession(): Promise<User> {
  const mePromise = authApi.me();
  const profilePromise = useProfileStore.getState().loadProfile();
  const me = await mePromise;
  await profilePromise;
  return me;
}

function dropSession(): void {
  useProfileStore.getState().clear();
  useAuthStore.setState({ user: null, status: 'guest' });
  
  
  queryClient.clear();
}

export const useAuthStore = create<AuthStoreState>()(
  devtools(
    () => ({
      status: 'loading',
      user: null,

      login: async (input) => {
        const response = await authApi.login(input);
        if (response.mfaRequired) {
          if (!response.challengeId) {
            throw new Error('auth response has no two-factor challenge');
          }
          return { mfaRequired: true, challengeId: response.challengeId };
        }
        const user = await establishSession();
        useAuthStore.setState({ user, status: 'authed' });
        return { mfaRequired: false };
      },

      verifyTwoFactor: async (input) => {
        await authApi.verifyTwoFactor(input);
        const user = await establishSession();
        useAuthStore.setState({ user, status: 'authed' });
      },

      register: async (input) => {
        const response = await authApi.register(input);
        
        
        if (response.mfaRequired) {
          if (!response.challengeId) {
            throw new Error('auth response has no email challenge');
          }
          return { mfaRequired: true, challengeId: response.challengeId };
        }
        const user = await establishSession();
        useAuthStore.setState({ user, status: 'authed' });
        return { mfaRequired: false };
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          
        } finally {
          dropSession();
        }
      },
    }),
    
    { name: 'auth-store', enabled: import.meta.env.DEV },
  ),
);


export async function bootstrapAuth(): Promise<void> {
  try {
    const user = await establishSession();
    useAuthStore.setState({ user, status: 'authed' });
  } catch {
    
    useAuthStore.setState({ user: null, status: 'guest' });
  }
}
