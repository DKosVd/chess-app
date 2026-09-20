import { describe, expect, it } from 'vitest';
import { BOARD_PRESETS, DEFAULT_BOARD_APPEARANCE } from '@/api/profile';
import {
  ACCENT_ORDER,
  ACCENTS,
  ACCENT_ORDER as ACCENTS_UI,
  CELL_ORDER,
  CELL_PALETTES,
  DEFAULT_BOARD_LOOK,
  PIECE_SHADOWS,
  PIECE_SIZES,
  SHADOW_ORDER,
  SIZE_ORDER,
  boardLookOf,
  boardLookVars,
  sameAppearance,
} from './appearance';



describe('Внешний вид доски: словарь', () => {
  it('все варианты шкал описаны в таблицах и в порядке интерфейса', () => {
    
    expect(CELL_ORDER.every((id) => id in CELL_PALETTES)).toBe(true);
    expect(ACCENT_ORDER.every((id) => id in ACCENTS)).toBe(true);
    expect(SHADOW_ORDER.every((id) => id in PIECE_SHADOWS)).toBe(true);
    expect(SIZE_ORDER.every((id) => id in PIECE_SIZES)).toBe(true);
    expect(ACCENTS_UI).toEqual(ACCENT_ORDER);
  });

  it('пресеты собраны только из существующих вариантов', () => {
    
    for (const preset of BOARD_PRESETS) {
      expect(CELL_PALETTES[preset.themeId]).toBeDefined();
      expect(ACCENTS[preset.active]).toBeDefined();
      expect(ACCENTS[preset.dots]).toBeDefined();
      expect(PIECE_SHADOWS[preset.shadow]).toBeDefined();
      expect(PIECE_SIZES[preset.size]).toBeDefined();
    }
  });

  it('коричневая палитра — как в lichess, зелёная — турнирная', () => {
    
    expect(CELL_PALETTES.brown).toEqual({ light: '#f0d9b5', dark: '#b58863' });
    expect(CELL_PALETTES.green).toEqual({ light: '#ebecd0', dark: '#739552' });
  });
});

describe('Внешний вид доски: значения для отрисовки', () => {
  it('акценты собираются с прозрачностью слоя: заливка мягче, точка плотнее', () => {
    
    const look = boardLookOf({ ...DEFAULT_BOARD_APPEARANCE, active: 'amber', dots: 'rose' });

    
    expect(look.active).toBe(`rgba(${ACCENTS.amber}, 0.45)`);
    expect(look.activeSoft).toBe(`rgba(${ACCENTS.amber}, 0.3)`);
    expect(look.dot).toBe(`rgba(${ACCENTS.rose}, 0.7)`);
  });

  it('тень и размер приходят из таблиц, а не считаются в компоненте', () => {
    
    const look = boardLookOf({ ...DEFAULT_BOARD_APPEARANCE, shadow: 'strong', size: 'l' });

    
    expect(look.shadow).toBe(PIECE_SHADOWS.strong);
    expect(look.size).toBe(PIECE_SIZES.l);
  });

  it('вид по умолчанию — тема приложения: графит, синий акцент, без тени', () => {
    
    expect(DEFAULT_BOARD_LOOK.light).toBe(CELL_PALETTES.slate.light);
    expect(DEFAULT_BOARD_LOOK.active).toBe(`rgba(${ACCENTS.blue}, 0.45)`);
    expect(DEFAULT_BOARD_LOOK.shadow).toBe(PIECE_SHADOWS.none);
    expect(DEFAULT_BOARD_LOOK.size).toBe(PIECE_SIZES.m);
  });

  it('наборы сравниваются по всем пяти настройкам', () => {
    
    const preset = BOARD_PRESETS[1]!;
    const tweaked = { ...preset, shadow: preset.shadow === 'none' ? 'soft' : 'none' } as const;

    
    expect(sameAppearance(preset, { ...preset })).toBe(true);
    expect(sameAppearance(preset, tweaked)).toBe(false);
  });

  it('CSS-переменные покрывают всё, что читают слои доски', () => {
    
    const vars = boardLookVars(boardLookOf(DEFAULT_BOARD_APPEARANCE));

    
    expect(Object.keys(vars).sort()).toEqual([
      '--board-active',
      '--board-active-soft',
      '--board-dot',
      '--board-piece-scale',
      '--board-piece-shadow',
    ]);
    expect(vars['--board-piece-scale']).toBe('1');
  });
});
