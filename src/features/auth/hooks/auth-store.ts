import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { authApi, type User, type VerifyTwoFactorInput } from '@/api/auth';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import type { LoginInput, RegisterInput } from '@/api/auth';


type AuthStatus = 'loading' | 'guest' | 'authed';


export type LoginResult = { mfaRequired: true; challengeId: string } | { mfaRequired: false };

interface AuthStoreState {
  status: AuthStatus;
  user: User | null;
  login: (input: LoginInput) => Promise<LoginResult>;
  verifyTwoFactor: (input: VerifyTwoFactorInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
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
        await authApi.register(input);
        const user = await establishSession();
        useAuthStore.setState({ user, status: 'authed' });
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
