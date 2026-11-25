import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RegisterInput } from '@/api/auth';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useProfileStore } from '@/features/profile/hooks/profile-store';



const INPUT: RegisterInput = {
  email: 'store@chess.local',
  password: 'password123',
  personalDataConsent: true,
};


function stubRoutes(routes: Record<string, unknown>) {
  const fetchMock = vi.fn((input: string) => {
    const path = new URL(input, 'http://localhost').pathname;
    const body = routes[path];
    return Promise.resolve(
      body === undefined ? new Response(null, { status: 401 }) : Response.json(body),
    );
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.setState({ user: null, status: 'loading' });
  useProfileStore.getState().clear();
});

describe('Стор сессии: регистрация', () => {
  it('код из письма: сессии нет и ни /me, ни /profile не запрашиваются', async () => {
    const fetchMock = stubRoutes({
      '/api/v1/auth/register': { userId: 'u1', mfaRequired: true, challengeId: 'challenge-1' },
    });

    const result = await useAuthStore.getState().register(INPUT);

    expect(result).toEqual({ mfaRequired: true, challengeId: 'challenge-1' });
    expect(useAuthStore.getState().status).toBe('loading');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('challenge без идентификатора — ошибка, а не «залогинен»', async () => {
    const fetchMock = stubRoutes({
      '/api/v1/auth/register': { userId: 'u1', mfaRequired: true },
    });

    await expect(useAuthStore.getState().register(INPUT)).rejects.toThrow(/challenge/u);

    expect(useAuthStore.getState().status).toBe('loading');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('ответ без второго фактора открывает сессию через /me и /profile', async () => {
    stubRoutes({
      '/api/v1/auth/register': { userId: 'u2' },
      '/api/v1/me': { id: 'u2', email: 'store@chess.local' },
      '/api/v1/profile': { tier: 'FREE' },
    });

    const result = await useAuthStore.getState().register(INPUT);

    expect(result).toEqual({ mfaRequired: false });
    expect(useAuthStore.getState().status).toBe('authed');
    expect(useAuthStore.getState().user?.id).toBe('u2');
    expect(useProfileStore.getState().profile?.tier).toBe('FREE');
  });
});
