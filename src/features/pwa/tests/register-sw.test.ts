import { describe, expect, it, vi } from 'vitest';
import { watchSwUpdates, type SwUpdateSource } from '@/features/pwa/utils/register-sw';




function fakeSource(controller: unknown): { source: SwUpdateSource; fire: () => void } {
  const listeners: (() => void)[] = [];
  return {
    source: {
      controller,
      addEventListener: (_type, listener) => listeners.push(listener),
    },
    fire: () => {
      for (const listener of listeners) listener();
    },
  };
}

describe('PWA: обновление версии', () => {
  it('новая версия сама открывается: новый воркер забрал вкладку — перезагрузка', () => {
    
    const reload = vi.fn();
    const { source, fire } = fakeSource({ scriptURL: '/sw.js' });

    
    watchSwUpdates(source, reload);
    fire();

    
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('первая установка не перезагружает: страница и так свежая', () => {
    
    const reload = vi.fn();
    const { source, fire } = fakeSource(null);

    
    watchSwUpdates(source, reload);
    fire();

    
    expect(reload).not.toHaveBeenCalled();
  });

  it('перезагружает один раз, а не на каждое событие', () => {
    
    const reload = vi.fn();
    const { source, fire } = fakeSource({ scriptURL: '/sw.js' });
    watchSwUpdates(source, reload);

    
    fire();
    fire();

    
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
