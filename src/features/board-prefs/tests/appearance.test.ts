import { describe, expect, it } from 'vitest';
import { BOARD_PRESETS, BOARD_THEME_NUMBER, DEFAULT_BOARD_APPEARANCE } from '@/api/profile';
import { STR } from '@/ui/strings';
import {
  ACCENT_ORDER,
  ACCENTS,
  CELL_PALETTES,
  DEFAULT_BOARD_LOOK,
  PIECE_SHADOWS,
  PIECE_SIZE_MAX,
  PIECE_SIZE_MIN,
  PIECE_SIZE_STEP,
  SHADOW_ORDER,
  activeFillOf,
  activeSoftFillOf,
  boardLookOf,
  boardLookVars,
  dotFillOf,
  normalizePieceSize,
  pieceScaleOf,
  sameAppearance,
} from '@/features/board-prefs/utils/appearance';




function luminance(hex: string): number {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => {
    const part = channel / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}


function contrastOf(light: string, dark: string): number {
  const a = luminance(light);
  const b = luminance(dark);
  const [max, min] = a > b ? [a, b] : [b, a];
  return (max + 0.05) / (min + 0.05);
}

describe('Внешний вид доски: словарь', () => {
  it('все варианты шкал описаны в таблицах, а шкала размера — с целыми границами', () => {
    
    expect(ACCENT_ORDER.every((id) => id in ACCENTS)).toBe(true);
    expect(SHADOW_ORDER.every((id) => id in PIECE_SHADOWS)).toBe(true);
    
    expect([...ACCENT_ORDER].sort()).toEqual(Object.keys(ACCENTS).sort());
    
    expect(PIECE_SIZE_MIN).toBeLessThan(PIECE_SIZE_MAX);
    expect((PIECE_SIZE_MAX - PIECE_SIZE_MIN) % PIECE_SIZE_STEP).toBe(0);
  });

  it('каждой палитре есть пресет, подпись и пара клеток', () => {
    
    
    
    expect(BOARD_PRESETS.map((preset) => preset.themeId).sort()).toEqual(
      Object.keys(CELL_PALETTES).sort(),
    );
    expect(Object.keys(STR.settings.presets).sort()).toEqual(Object.keys(CELL_PALETTES).sort());
  });

  it('палитры попарно различны: две одинаковые пары — это один выбор под двумя именами', () => {
    
    const pairs = Object.values(CELL_PALETTES).map((palette) => `${palette.light}/${palette.dark}`);

    
    expect(new Set(pairs).size).toBe(pairs.length);
  });

  it('пресеты собраны только из существующих вариантов', () => {
    
    for (const preset of BOARD_PRESETS) {
      expect(CELL_PALETTES[preset.themeId]).toBeDefined();
      expect(ACCENTS[preset.active]).toBeDefined();
      expect(ACCENTS[preset.dots]).toBeDefined();
      expect(PIECE_SHADOWS[preset.shadow]).toBeDefined();
      
      expect(preset.size).toBeGreaterThanOrEqual(PIECE_SIZE_MIN);
      expect(preset.size).toBeLessThanOrEqual(PIECE_SIZE_MAX);
    }
  });

  it('коричневая палитра — как в lichess, зелёная — турнирная', () => {
    
    expect(CELL_PALETTES.brown).toEqual({ light: '#f0d9b5', dark: '#b58863' });
    expect(CELL_PALETTES.green).toEqual({ light: '#ebecd0', dark: '#739552' });
  });

  it('дерево и спокойные палитры — тона lichess, а не выдуманные цвета', () => {
    
    
    
    expect(CELL_PALETTES.wood).toEqual({ light: '#f4dfb8', dark: '#b1793f' });
    expect(CELL_PALETTES.wood4).toEqual({ light: '#d8b183', dark: '#7a5230' });
    expect(CELL_PALETTES.blue).toEqual({ light: '#dee3e6', dark: '#8ca2ad' });
    expect(CELL_PALETTES.grey).toEqual({ light: '#ffffff', dark: '#c4c4c4' });
    expect(CELL_PALETTES.marble).toEqual({ light: '#e9e8e3', dark: '#8d9c8c' });
  });

  it('светлая и тёмная клетки каждой палитры различимы', () => {
    
    
    
    for (const [id, palette] of Object.entries(CELL_PALETTES)) {
      expect(contrastOf(palette.light, palette.dark), `палитра ${id}`).toBeGreaterThanOrEqual(1.5);
    }
  });

  it('каждой палитре в интерфейсе есть номер контракта', () => {
    
    expect(Object.keys(BOARD_THEME_NUMBER).sort()).toEqual(Object.keys(CELL_PALETTES).sort());
  });
});

describe('Внешний вид доски: значения для отрисовки', () => {
  it('акценты собираются с прозрачностью слоя: заливка мягче, точка плотнее', () => {
    
    const look = boardLookOf({ ...DEFAULT_BOARD_APPEARANCE, active: 'amber', dots: 'rose' });

    
    expect(look.active).toBe(`rgba(${ACCENTS.amber}, 0.45)`);
    expect(look.activeSoft).toBe(`rgba(${ACCENTS.amber}, 0.3)`);
    expect(look.dot).toBe(`rgba(${ACCENTS.rose}, 0.7)`);
    
    expect(activeFillOf('amber')).toBe(look.active);
    expect(activeSoftFillOf('amber')).toBe(look.activeSoft);
    expect(dotFillOf('rose')).toBe(look.dot);
  });

  it('размер фигур судится одним правилом: границы, шаг и старое хранилище', () => {
    
    expect(normalizePieceSize('l')).toBe(112);
    expect(normalizePieceSize('s')).toBe(86);
    
    expect(normalizePieceSize(102)).toBe(102);
    expect(normalizePieceSize(101)).toBe(102);
    
    expect(normalizePieceSize(10)).toBeUndefined();
    expect(normalizePieceSize(200)).toBeUndefined();
    expect(normalizePieceSize('huge')).toBeUndefined();
    expect(normalizePieceSize(null)).toBeUndefined();
    
    expect(pieceScaleOf(PIECE_SIZE_MAX)).toBeCloseTo(1.3);
  });

  it('масштаб и тень приходят из шкал, а не считаются в компоненте', () => {
    
    const look = boardLookOf({ ...DEFAULT_BOARD_APPEARANCE, shadow: 'strong', size: 112 });

    
    expect(look.shadow).toBe(PIECE_SHADOWS.strong);
    expect(look.size).toBeCloseTo(1.12);
  });

  it('вид по умолчанию — тема приложения: графит, синий акцент, без тени', () => {
    
    expect(DEFAULT_BOARD_LOOK.light).toBe(CELL_PALETTES.slate.light);
    expect(DEFAULT_BOARD_LOOK.active).toBe(`rgba(${ACCENTS.blue}, 0.45)`);
    expect(DEFAULT_BOARD_LOOK.shadow).toBe(PIECE_SHADOWS.none);
    expect(DEFAULT_BOARD_LOOK.size).toBe(1);
  });

  it('наборы сравниваются по всем пяти настройкам', () => {
    
    const preset = BOARD_PRESETS[1]!;
    const tweaked = { ...preset, shadow: preset.shadow === 'none' ? 'soft' : 'none' } as const;

    
    expect(sameAppearance(preset, { ...preset })).toBe(true);
    expect(sameAppearance(preset, tweaked)).toBe(false);
  });

  it('набор фигур попадает в вид доски: свои SVG у каждого набора', () => {
    
    const classic = boardLookOf(DEFAULT_BOARD_APPEARANCE);
    const flat = boardLookOf(DEFAULT_BOARD_APPEARANCE, 'flat');

    
    
    expect(Object.keys(classic.pieces)).toHaveLength(12);
    expect(Object.keys(flat.pieces)).toHaveLength(12);
    expect(classic.pieces.wK).not.toBe(flat.pieces.wK);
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
