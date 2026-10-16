import { describe, expect, it } from 'vitest';
import {
  SW_NAVIGATE_DENYLIST,
  SW_NAVIGATE_FALLBACK,
  SW_PRECACHE_IGNORES,
  SW_PRECACHE_PATTERNS,
  SW_RUNTIME_CACHING,
} from './sw-config';




const ruleFor = (path: string) =>
  SW_RUNTIME_CACHING.find((rule) => rule.urlPattern.test(`https://strong-moves.ru${path}`)) ?? null;

describe('PWA: precache оболочки', () => {
  it('ассеты, html и иконки приложения кэшируются', () => {
    const patterns = SW_PRECACHE_PATTERNS.join(' ');
    for (const ext of ['js', 'css', 'html', 'svg', 'png', 'ico', 'webmanifest']) {
      expect(patterns, ext).toContain(ext);
    }
  });

  it('тяжёлый движок в precache не попадает', () => {
    const ignores = SW_PRECACHE_IGNORES.join(' ');
    
    expect(ignores).toContain('/engines/');
    
    expect(ignores).toContain('/pieces/');
  });

  it('ленивый чанк потока HLS — в установку не идёт, но кэшируется по использованию', () => {
    
    
    expect(SW_PRECACHE_IGNORES.join(' ')).toContain('hls-');
    
    const rule = ruleFor('/assets/hls-BFpXDghs.js');
    expect(rule?.handler).toBe('CacheFirst');
    expect(rule?.options?.cacheName).toBe('hls-player');
  });
});

describe('PWA: офлайн-навигации', () => {
  it('отдают SPA-оболочку', () => {
    expect(SW_NAVIGATE_FALLBACK).toBe('/index.html');
  });

  it('но не API и не движок', () => {
    for (const path of ['/api/v1/review', '/engines/stockfish-19.js']) {
      expect(
        SW_NAVIGATE_DENYLIST.some((re) => re.test(path)),
        path,
      ).toBe(true);
    }
  });
});

describe('PWA: правила выполнения запросов', () => {
  it('шаблон сверяется с полным URL — как в Workbox', () => {
    
    const engine = SW_RUNTIME_CACHING.find((rule) => rule.options?.cacheName === 'engine-lite');
    expect(engine?.urlPattern.test('https://strong-moves.ru/engines/stockfish-19-lite.wasm')).toBe(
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
