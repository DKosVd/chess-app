import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { authApi, type AuthTokens, type User } from '@/api/auth';
import type { LoginInput, RegisterInput } from '@/api/auth';


const REFRESH_STORAGE_KEY = 'ctp.refreshToken';

type AuthStatus = 'loading' | 'guest' | 'authed';

interface AuthStoreState {
  status: AuthStatus;
  user: User | null;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

let accessToken: string | null = null;


export function getAccessToken(): string | null {
  return accessToken;
}

function readStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_STORAGE_KEY);
  } catch {
    return null;
  }
}

function persistRefreshToken(token: string): void {
  try {
    localStorage.setItem(REFRESH_STORAGE_KEY, token);
  } catch {
    
  }
}

function clearStoredRefreshToken(): void {
  try {
    localStorage.removeItem(REFRESH_STORAGE_KEY);
  } catch {
    
  }
}

function setSession(tokens: AuthTokens, user: User): void {
  accessToken = tokens.accessToken;
  persistRefreshToken(tokens.refreshToken);
  useAuthStore.setState({ user, status: 'authed' });
}

function dropSession(): void {
  accessToken = null;
  clearStoredRefreshToken();
  useAuthStore.setState({ user: null, status: 'guest' });
}

export const useAuthStore = create<AuthStoreState>()(
  devtools(
    () => ({
      status: 'loading',
      user: null,

      login: async (input) => {
        const tokens = await authApi.login(input);
        const me = await authApi.me(tokens.accessToken);
        setSession(tokens, me);
      },

      register: async (input) => {
        const tokens = await authApi.register(input);
        const me = await authApi.me(tokens.accessToken);
        setSession(tokens, me);
      },

      logout: () => {
        dropSession();
      },
    }),
    
    { name: 'auth-store', enabled: import.meta.env.DEV },
  ),
);


export async function refreshUser(): Promise<void> {
  const token = accessToken;
  if (!token) return;
  try {
    const me = await authApi.me(token);
    useAuthStore.setState((state) =>
      state.user && state.user.id === me.id ? { ...state, user: me } : state,
    );
  } catch {
    
  }
}


export async function bootstrapAuth(): Promise<void> {
  const refreshToken = readStoredRefreshToken();
  if (!refreshToken) {
    useAuthStore.setState({ status: 'guest' });
    return;
  }
  try {
    const tokens = await authApi.refresh(refreshToken);
    const me = await authApi.me(tokens.accessToken);
    setSession(tokens, me);
  } catch {
    dropSession();
  }
}
