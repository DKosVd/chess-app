import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { authApi, type AuthTokens, type User } from '@/api/auth';
import type { LoginInput, RegisterInput } from '@/api/auth';

type AuthStatus = 'loading' | 'guest' | 'authed';

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => void;
}

const REFRESH_STORAGE_KEY = 'ctp.refreshToken';

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  
  const accessTokenRef = useRef<string | null>(null);

  const applySession = useCallback((tokens: AuthTokens, nextUser: User) => {
    accessTokenRef.current = tokens.accessToken;
    try {
      localStorage.setItem(REFRESH_STORAGE_KEY, tokens.refreshToken);
    } catch {
      
    }
    setUser(nextUser);
    setStatus('authed');
  }, []);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    try {
      localStorage.removeItem(REFRESH_STORAGE_KEY);
    } catch {
      
    }
    setUser(null);
    setStatus('guest');
  }, []);

  
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      const refreshToken = readStoredRefreshToken();
      if (!refreshToken) {
        if (!cancelled) setStatus('guest');
        return;
      }
      try {
        const tokens = await authApi.refresh(refreshToken);
        const me = await authApi.me(tokens.accessToken);
        if (cancelled) return;
        applySession(tokens, me);
      } catch {
        if (cancelled) return;
        clearSession();
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [applySession, clearSession]);

  const login = useCallback(
    async (input: LoginInput) => {
      const tokens = await authApi.login(input);
      const me = await authApi.me(tokens.accessToken);
      applySession(tokens, me);
    },
    [applySession],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const tokens = await authApi.register(input);
      const me = await authApi.me(tokens.accessToken);
      applySession(tokens, me);
    },
    [applySession],
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, login, register, logout }),
    [status, user, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth должен вызываться внутри <AuthProvider>');
  }
  return ctx;
}
