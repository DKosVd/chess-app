import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ENGINE_NET,
  ENGINE_CHOICE_KEY,
  sanitizeEngineNet,
} from '@/features/engine/utils/engine-choice';



describe('Выбор движка: нормализация', () => {
  it('известные сети проходят как есть', () => {
    expect(sanitizeEngineNet('lite')).toBe('lite');
    expect(sanitizeEngineNet('full')).toBe('full');
  });

  it('мусор любого вида откатывается к lite', () => {
    expect(sanitizeEngineNet('medium')).toBe('lite');
    expect(sanitizeEngineNet('')).toBe('lite');
    expect(sanitizeEngineNet(null)).toBe('lite');
    expect(sanitizeEngineNet(undefined)).toBe('lite');
    expect(sanitizeEngineNet({ net: 'full' })).toBe('lite');
    expect(sanitizeEngineNet(['full'])).toBe('lite');
  });

  it('дефолт — облегчённая сборка: тяжёлую выбирают осознанно', () => {
    expect(DEFAULT_ENGINE_NET).toBe('lite');
  });
});

describe('Выбор движка: чтение из хранилища', () => {
  
  async function loadChoice(net: unknown) {
    localStorage.setItem(ENGINE_CHOICE_KEY, JSON.stringify({ state: { net }, version: 0 }));
    vi.resetModules();
    return import('@/features/engine/utils/engine-choice');
  }

  it('сохранённый выбор возвращается', async () => {
    
    const { useEngineChoiceStore } = await loadChoice('full');

    
    expect(useEngineChoiceStore.getState().net).toBe('full');
  });

  it('мусор в хранилище не ломает выбор: читаем дефолт', async () => {
    
    const { useEngineChoiceStore } = await loadChoice('turbo');

    
    expect(useEngineChoiceStore.getState().net).toBe('lite');
  });
});
