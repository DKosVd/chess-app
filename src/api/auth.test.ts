import { afterEach, describe, expect, it, vi } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { ApiError } from '@/lib/api';
import { authApi } from './auth';




function stubFetch(response: Response) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(response)),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Сессия: что считается входом', () => {
  it('ответ с идентификатором — пользователь', async () => {
    
    stubFetch(
      Response.json({ id: '11111111-1111-4111-8111-111111111111', email: 'lite@chess.local' }),
    );

    
    const me = await authApi.me();

    
    expect(me.id).toBe('11111111-1111-4111-8111-111111111111');
    expect(me.email).toBe('lite@chess.local');
  });

  it.each([
    ['пустой объект', {}],
    ['id не строка', { id: 42 }],
    ['пустой id', { id: '' }],
    ['null вместо пользователя', null],
  ])('JSON без пользователя (%s) — не сессия', async (_label, body) => {
    
    stubFetch(Response.json(body));

    
    const error = await authApi.me().catch((e: unknown) => e);

    
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ message: 'unexpected_content', status: HTTP_STATUS.OK });
  });

  it('SPA-оболочка вместо API не пускает в приложение', async () => {
    
    stubFetch(
      new Response('<!doctype html><html><body>shell</body></html>', {
        status: HTTP_STATUS.OK,
        headers: { 'Content-Type': 'text/html' },
      }),
    );

    
    const error = await authApi.me().catch((e: unknown) => e);

    
    expect(error).toBeInstanceOf(ApiError);
  });
});
