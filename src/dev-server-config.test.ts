import { describe, expect, it } from 'vitest';
import config from '../vite.config';




async function devConfig() {
  const resolved = await config({ mode: 'development', command: 'serve' });
  return resolved;
}

describe('Конфиг dev-сервера', () => {
  it('запросы `/api` уходят на бэк, а не в SPA-оболочку', async () => {
    
    const { server } = await devConfig();

    
    expect(server?.proxy).toBeDefined();
    expect(server?.proxy?.['/api']).toBeDefined();
    expect(server?.proxy?.['/api']).toMatchObject({ changeOrigin: true });
  });

  it('правило медиа появляется только с заданным хостом хранилища', async () => {
    
    const { server } = await devConfig();
    const env = process.env.VITE_MEDIA_PROXY_TARGET;

    
    
    expect(server?.proxy?.['/media-proxy'] ? true : false).toBe(Boolean(env));
  });

  it('изоляция документа включена: без COOP/COEP движок теряет потоки', async () => {
    
    const { server } = await devConfig();

    
    expect(server?.headers).toMatchObject({
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    });
  });
});
