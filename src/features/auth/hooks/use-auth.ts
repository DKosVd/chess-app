import { useAuthStore } from './auth-store';


export function useAuthStatus() {
  return useAuthStore((s) => s.status);
}


export function useAuth() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const verifyTwoFactor = useAuthStore((s) => s.verifyTwoFactor);
  const register = useAuthStore((s) => s.register);
  const logout = useAuthStore((s) => s.logout);

  return { status, user, login, verifyTwoFactor, register, logout };
}
