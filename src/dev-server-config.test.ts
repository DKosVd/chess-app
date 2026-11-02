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

  it('правила медиа в dev нет: адрес из контракта идёт в разметку как есть', async () => {
    
    const { server } = await devConfig();

    
    
    expect(server?.proxy?.['/media-proxy']).toBeUndefined();
  });

  it('`/video` в dev идёт на тот же хост, что и в боевом конфиге', async () => {
    
    const { server } = await devConfig();
    const rule = server?.proxy?.['/video'];

    
    
    
    expect(rule).toMatchObject({ target: 'https://runtime.video.cloud.yandex.net' });
  });

  it('отчёт покрытия не в наблюдении: он не исходник и дёргал перезагрузки', async () => {
    
    const { server } = await devConfig();

    
    
    expect(server?.watch?.ignored).toContain('**/coverage/**');
  });

  it('изоляция документа включена: без COOP/COEP движок теряет потоки', async () => {
    
    const { server } = await devConfig();

    
    expect(server?.headers).toMatchObject({
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    });
  });
});
