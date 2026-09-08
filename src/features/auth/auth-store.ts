import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { authApi, type Tier } from '@/api/auth';
import { profileApi, type ProfileResponse } from '@/api/profile';
import { useProfileStore } from '@/features/profile/profile-store';
import type { LoginInput, RegisterInput } from '@/api/auth';


type AuthStatus = 'loading' | 'guest' | 'authed';


export interface SessionUser {
  id: string;
  email: string;
  displayName?: string;
  tier: Tier;
}

interface AuthStoreState {
  status: AuthStatus;
  user: SessionUser | null;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}


async function establishSession(): Promise<SessionUser> {
  const me = await authApi.me();
  let profile: ProfileResponse | null = null;
  try {
    profile = await profileApi.get();
  } catch {
    
    profile = null;
  }
  useProfileStore.getState().setProfile(profile);
  return { id: me.id, email: me.email, displayName: me.displayName, tier: profile?.tier ?? 'FREE' };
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
