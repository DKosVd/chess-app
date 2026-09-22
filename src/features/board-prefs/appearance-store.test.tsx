import { describe, expect, it, vi } from 'vitest';
import {
  BOARD_APPEARANCE_KEY,
  sanitizeBoardAppearancePatch,
  useBoardAppearanceStore,
} from './appearance-store';



describe('Тонкий вид доски: нормализация', () => {
  it('известные значения шкал проходят как есть', () => {
    
    const patch = { active: 'violet', dots: 'rose', shadow: 'strong', size: 'l' } as const;

    
    expect(sanitizeBoardAppearancePatch(patch)).toEqual(patch);
  });

  it('мусор выбрасывается, а не подменяется дефолтом', () => {
    
    const garbage = { active: 'синий', dots: '-1', shadow: 9, size: 101, boardTheme: 3 };

    
    expect(sanitizeBoardAppearancePatch(garbage)).toEqual({});
    expect(sanitizeBoardAppearancePatch(null)).toEqual({});
    expect(sanitizeBoardAppearancePatch('night')).toEqual({});
  });

  it('частичная настройка остаётся частичной', () => {
    
    const patch = sanitizeBoardAppearancePatch({ shadow: 'none', size: 'm', evil: 'x' });

    
    expect(patch).toEqual({ shadow: 'none', size: 'm' });
  });
});

describe('Тонкий вид доски: хранилище', () => {
  
  async function loadAppearance(appearance: unknown) {
    localStorage.setItem(
      BOARD_APPEARANCE_KEY,
      JSON.stringify({ state: { appearance }, version: 0 }),
    );
    vi.resetModules();
    return import('./appearance-store');
  }

  it('сохранённая настройка возвращается после перезагрузки', async () => {
    
    const { useBoardAppearanceStore: store } = await loadAppearance({ active: 'amber', size: 'l' });

    
    expect(store.getState().appearance).toEqual({ active: 'amber', size: 'l' });
  });

  it('испорченное хранилище не навязывает вид', async () => {
    
    const { useBoardAppearanceStore: store } = await loadAppearance({
      active: 'золотой',
      size: 'huge',
    });

    
    expect(store.getState().appearance).toEqual({});
  });

  it('запись нормализуется: мусор в хранилище не попадает', () => {
    
    useBoardAppearanceStore
      .getState()
      .setAppearance({ active: 'rose', dots: 'старый', shadow: 'soft', size: 's' } as never);

    
    expect(useBoardAppearanceStore.getState().appearance).toEqual({
      active: 'rose',
      shadow: 'soft',
      size: 's',
    });
  });
});
