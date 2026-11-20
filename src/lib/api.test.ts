import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request, requestText } from './api';




function stubFetch(response: Response | Error) {
  const fetchMock = vi.fn((_input: RequestInfo | URL, _init?: RequestInit): Promise<Response> =>
    response instanceof Error ? Promise.reject(response) : Promise.resolve(response),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Запрос: успешный ответ', () => {
  it('GET по умолчанию: JSON разбирается, тело не отправляем', async () => {
    
    const fetchMock = stubFetch(Response.json({ tier: 'LITE' }));

    
    const data = await request<{ tier: string }>('/profile');

    
    expect(data).toEqual({ tier: 'LITE' });
    expect(fetchMock).toHaveBeenCalledWith('/api/v1/profile', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: undefined,
    });
  });

  it('дополнительные заголовки не затирают Content-Type', async () => {
    
    const fetchMock = stubFetch(Response.json({ ok: true }));

    
    await request('/studies/1', { method: 'PATCH', headers: { 'If-Match': '"2"' } });

    
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({
      'Content-Type': 'application/json',
      'If-Match': '"2"',
    });
  });

  it('POST сериализует тело в JSON', async () => {
    
    const fetchMock = stubFetch(Response.json({ ok: true }));

    
    await request('/challenge/submit', { method: 'POST', body: { correct: 3 } });

    
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: 'POST',
      body: JSON.stringify({ correct: 3 }),
    });
  });

  it('204 — это успех без данных', async () => {
    
    stubFetch(new Response(null, { status: 204 }));

    
    await expect(request('/sessions/1/complete', { method: 'POST' })).resolves.toBeUndefined();
  });

  it('пустое тело — это отсутствие данных, а не ошибка', async () => {
    
    stubFetch(new Response('', { status: 200 }));

    
    await expect(request('/profile')).resolves.toBeNull();
  });

  it('SPA-оболочка вместо API — отказ, а не данные профиля', async () => {
    
    
    stubFetch(
      new Response('<!doctype html><html><body>shell</body></html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
    );

    
    const error = await request('/me').catch((e: unknown) => e);

    
    
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ message: 'unexpected_content', status: 200 });
    expect((error as ApiError).message).not.toContain('<html');
  });

  it('JSON-заголовок с битым телом — тот же случай', async () => {
    
    stubFetch(
      new Response('{"id":', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    
    const error = await request('/me').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'unexpected_content', status: 200 });
  });
});

describe('Текстовый ответ: PGN', () => {
  it('возвращает тело как есть, без JSON-разбора', async () => {
    
    stubFetch(new Response('1. e4 e5', { headers: { 'Content-Type': 'application/x-chess-pgn' } }));

    
    await expect(requestText('/studies/abc/pgn')).resolves.toBe('1. e4 e5');
  });

  it('ошибку разбирает как JSON и сохраняет код', async () => {
    
    stubFetch(Response.json({ detail: 'Нет доступа', code: 'access_revoked' }, { status: 403 }));

    
    const error = await requestText('/studies/abc/pgn').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'Нет доступа', status: 403, code: 'access_revoked' });
  });

  it('JSON-ошибка без code тоже даёт текст ответа', async () => {
    
    stubFetch(Response.json({ detail: 'PGN недоступен' }, { status: 404 }));

    
    const error = await requestText('/studies/abc/pgn').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'PGN недоступен', status: 404 });
    expect((error as ApiError).code).toBeUndefined();
  });

  it('null в detail даёт сообщение по статусу', async () => {
    
    stubFetch(Response.json({ detail: null, code: 'invalid_pgn' }, { status: 422 }));

    
    const error = await requestText('/studies/abc/pgn').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'HTTP 422', status: 422, code: 'invalid_pgn' });
  });

  it('не-JSON ошибка остаётся статусом, а обрыв сети — кодом 0', async () => {
    
    stubFetch(new Response('oops', { status: 500 }));

    
    const error = await requestText('/studies/abc/pgn').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'HTTP 500', status: 500 });

    
    stubFetch(new TypeError('Failed to fetch'));
    const network = await requestText('/studies/abc/pgn').catch((e: unknown) => e);
    expect(network).toMatchObject({ message: 'network_error', status: 0 });
  });
});

describe('Запрос: ошибки', () => {
  it('RFC7807: сообщение берём из detail, код — из code', async () => {
    
    stubFetch(
      Response.json({ detail: 'Подписка уже оформлена', code: 'already_active' }, { status: 409 }),
    );

    
    const error = await request('/billing/trial', { method: 'POST' }).catch((e: unknown) => e);

    
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      message: 'Подписка уже оформлена',
      status: 409,
      code: 'already_active',
    });
  });

  it('ответ без code оставляет код ошибки пустым', async () => {
    
    stubFetch(Response.json({ detail: 'Просто detail' }, { status: 400 }));

    
    const error = await request('/positions/1').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'Просто detail', status: 400 });
    expect((error as ApiError).code).toBeUndefined();
  });

  it('null в code не превращается в строку «null»', async () => {
    
    stubFetch(Response.json({ detail: 'Сбой', code: null }, { status: 422 }));

    
    const error = await request('/positions/1').catch((e: unknown) => e);

    
    expect((error as ApiError).code).toBe('');
  });

  it.each([
    ['без тела', new Response(null, { status: 404 }), 'HTTP 404'],
    ['с пустым detail', Response.json({ detail: '' }, { status: 400 }), 'HTTP 400'],
    ['с null в detail', Response.json({ detail: null }, { status: 422 }), 'HTTP 422'],
    ['с текстом вместо объекта', new Response('oops', { status: 400 }), 'unexpected_content'],
    [
      'с HTML-страницей прокси',
      new Response('<html>502 Bad Gateway</html>', {
        status: 502,
        headers: { 'Content-Type': 'text/html' },
      }),
      'unexpected_content',
    ],
  ])('ошибка %s даёт сообщение по статусу или коду', async (_label, response, message) => {
    
    stubFetch(response);

    
    const error = await request('/positions/1').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message, status: response.status });
  });

  it('обрыв сети — не HTTP-ошибка, а отдельный код 0', async () => {
    
    stubFetch(new TypeError('Failed to fetch'));

    
    const error = await request('/profile').catch((e: unknown) => e);

    
    expect(error).toMatchObject({ message: 'network_error', status: 0 });
  });

  it('ApiError несёт код для маппинга на локали', () => {
    
    const error = new ApiError('Запрещено', 403, 'forbidden');

    
    expect(error).toMatchObject({
      name: 'ApiError',
      message: 'Запрещено',
      status: 403,
      code: 'forbidden',
    });
    expect(error).toBeInstanceOf(Error);
  });
});
