import { afterEach, describe, expect, it } from 'vitest';
import { loadMetrika, parseCounterId } from '@/features/cookie-consent/utils/metrika';


describe('Яндекс.Метрика: загрузчик', () => {
  afterEach(() => {
    document.head.querySelectorAll('script[data-metrika]').forEach((node) => node.remove());
    delete window.ym;
  });

  it('номер счётчика — только цифры; пустое значение означает «аналитики нет»', () => {
    expect(parseCounterId(undefined)).toBeNull();
    expect(parseCounterId('')).toBeNull();
    expect(parseCounterId('abc')).toBeNull();
    expect(parseCounterId('12a')).toBeNull();
    expect(parseCounterId('12345678')).toBe(12345678);
    expect(parseCounterId(' 42 ')).toBe(42);
  });

  it('подключает скрипт один раз и инициализирует счётчик один раз', () => {
    loadMetrika(123);
    loadMetrika(123);

    const scripts = document.head.querySelectorAll('script[data-metrika="123"]');
    expect(scripts).toHaveLength(1);
    expect((scripts[0] as HTMLScriptElement).src).toBe('https://mc.yandex.ru/metrika/tag.js');
    
    expect((scripts[0] as HTMLScriptElement).crossOrigin).toBe('anonymous');
    expect(window.ym?.l).toHaveLength(1);
    expect(window.ym?.l?.[0]).toEqual([
      123,
      'init',
      { clickmap: true, trackLinks: true, accurateTrackBounce: true },
    ]);
  });
});
