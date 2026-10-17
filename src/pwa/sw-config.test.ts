import { describe, expect, it } from 'vitest';
import { SW_PRECACHE_IGNORES, SW_PRECACHE_PATTERNS, SW_RUNTIME_CACHING } from './sw-config';




const asNavigation = { request: { mode: 'navigate' } } as unknown as { request: Request };


const ruleFor = (path: string) =>
  SW_RUNTIME_CACHING.find((rule) =>
    rule.urlPattern instanceof RegExp
      ? rule.urlPattern.test(`https://strong-moves.ru${path}`)
      : false,
  ) ?? null;

describe('PWA: precache оболочки', () => {
  it('ассеты, иконки и манифест кэшируются на установку', () => {
    const patterns = SW_PRECACHE_PATTERNS.join(' ');
    for (const ext of ['js', 'css', 'svg', 'png', 'ico', 'webmanifest']) {
      expect(patterns, ext).toContain(ext);
    }
  });

  it('документа (`html`) в precache нет: свежую версию отдаёт сеть', () => {
    
    
    expect(SW_PRECACHE_PATTERNS.join(' ')).not.toContain('html');
  });

  it('тяжёлый движок в precache не попадает', () => {
    const ignores = SW_PRECACHE_IGNORES.join(' ');
    
    expect(ignores).toContain('/engines/');
    
    expect(ignores).toContain('/pieces/');
  });
});

describe('PWA: офлайн-навигации', () => {
  it('документ запрашивается сначала в сети, кеш — страховка на офлайн', () => {
    
    const navigation = SW_RUNTIME_CACHING[0];
    if (!navigation) throw new Error('В правилах нет правила навигации');
    expect(typeof navigation.urlPattern).toBe('function');

    
    const matches = navigation.urlPattern as (context: { request: Request }) => boolean;
    expect(matches(asNavigation)).toBe(true);
    expect(navigation.handler).toBe('NetworkFirst');
    expect(navigation.options?.cacheName).toBe('html-cache');
    
    expect(navigation.options?.networkTimeoutSeconds).toBe(3);
  });

  it('навигацию не перехватывают правила ассетов и API', () => {
    
    
    expect(ruleFor('/api/v1/review')?.handler).toBe('NetworkOnly');
    expect(ruleFor('/engines/stockfish-19-lite.wasm')?.handler).toBe('CacheFirst');
  });
});

describe('PWA: правила выполнения запросов', () => {
  it('шаблон сверяется с полным URL — как в Workbox', () => {
    
    const engine = SW_RUNTIME_CACHING.find((rule) => rule.options?.cacheName === 'engine-lite');
    const pattern = engine?.urlPattern;
    expect(pattern).toBeInstanceOf(RegExp);
    expect((pattern as RegExp).test('https://strong-moves.ru/engines/stockfish-19-lite.wasm')).toBe(
      true,
    );
  });

  it('lite-движок, шрифты, звуки и картинки фигур кэшируются по требованию', () => {
    expect(ruleFor('/engines/stockfish-19-lite.wasm')?.handler).toBe('CacheFirst');
    expect(ruleFor('/fonts/golos-text.woff2')?.handler).toBe('CacheFirst');
    expect(ruleFor('/sounds/move.aac')?.handler).toBe('CacheFirst');
    expect(ruleFor('/pieces/volume/classic/white-king.png')?.handler).toBe('CacheFirst');
  });

  it('данные API не кэшируются', () => {
    expect(ruleFor('/api/v1/plans/daily')?.handler).toBe('NetworkOnly');
  });

  it('полные сборки движка не кэшируются ни одним правилом', () => {
    expect(ruleFor('/engines/stockfish-19.js')).toBeNull();
  });
});
