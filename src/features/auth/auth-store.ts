import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { authApi, type User } from '@/api/auth';
import { profileApi } from '@/api/profile';
import { useProfileStore } from '@/features/profile/profile-store';
import type { LoginInput, RegisterInput } from '@/api/auth';


type AuthStatus = 'loading' | 'guest' | 'authed';

interface AuthStoreState {
  status: AuthStatus;
  user: User | null;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}


async function establishSession(): Promise<User> {
  const mePromise = authApi.me();
  const profilePromise = profileApi.get().catch(() => null);
  const me = await mePromise;
  const profile = await profilePromise;
  useProfileStore.getState().setProfile(profile);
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
        await authApi.login(input);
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
