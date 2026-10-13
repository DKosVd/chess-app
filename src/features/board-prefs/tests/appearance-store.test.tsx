import { describe, expect, it, vi } from 'vitest';
import {
  BOARD_APPEARANCE_KEY,
  sanitizeBoardAppearancePatch,
  useBoardAppearanceStore,
} from '@/features/board-prefs/hooks/appearance-store';



describe('Тонкий вид доски: нормализация', () => {
  it('известные значения шкал проходят как есть', () => {
    
    const patch = { active: 'violet', dots: 'rose', shadow: 'strong', size: 112 } as const;

    
    expect(sanitizeBoardAppearancePatch(patch)).toEqual(patch);
  });

  it('старые ступени размера переводятся в проценты, а не теряются', () => {
    
    
    expect(sanitizeBoardAppearancePatch({ size: 'l' })).toEqual({ size: 112 });
    expect(sanitizeBoardAppearancePatch({ size: 's' })).toEqual({ size: 86 });
  });

  it('мусор выбрасывается, а не подменяется дефолтом', () => {
    
    const garbage = { active: 'синий', dots: '-1', shadow: 9, size: 200, boardTheme: 3 };

    
    expect(sanitizeBoardAppearancePatch(garbage)).toEqual({});
    expect(sanitizeBoardAppearancePatch(null)).toEqual({});
    expect(sanitizeBoardAppearancePatch('night')).toEqual({});
  });

  it('частичная настройка остаётся частичной', () => {
    
    const patch = sanitizeBoardAppearancePatch({ shadow: 'none', size: 100, evil: 'x' });

    
    expect(patch).toEqual({ shadow: 'none', size: 100 });
  });
});

describe('Тонкий вид доски: хранилище', () => {
  
  async function loadAppearance(appearance: unknown) {
    localStorage.setItem(
      BOARD_APPEARANCE_KEY,
      JSON.stringify({ state: { appearance }, version: 0 }),
    );
    vi.resetModules();
    return import('@/features/board-prefs/hooks/appearance-store');
  }

  it('сохранённая настройка возвращается после перезагрузки', async () => {
    
    const { useBoardAppearanceStore: store } = await loadAppearance({ active: 'amber', size: 112 });

    
    expect(store.getState().appearance).toEqual({ active: 'amber', size: 112 });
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
      .setAppearance({ active: 'rose', dots: 'старый', shadow: 'soft', size: 130 } as never);

    
    expect(useBoardAppearanceStore.getState().appearance).toEqual({
      active: 'rose',
      shadow: 'soft',
      size: 130,
    });
  });
});
