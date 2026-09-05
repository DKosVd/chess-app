import { getAccessToken } from '@/features/auth/auth-store';


export function currentMockUserId(): string | null {
  const token = getAccessToken();
  if (!token) return null;
  const id = token.replace(/^access\./, '');
  return id && token !== id ? id : null;
}
