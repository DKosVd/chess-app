import { describe, expect, it } from 'vitest';
import {
  BOARD_PIECE_SET_NUMBER,
  BOARD_PRESETS,
  BOARD_THEME_NUMBER,
  DEFAULT_BOARD_APPEARANCE,
  DEFAULT_BOARD_PREFS,
  DEFAULT_BOARD_SETTINGS,
  boardPrefsToDto,
  boardSettingsToPrefs,
  presetOfAppearance,
} from './profile';




const CUSTOM = {
  themeId: 'brown',
  active: 'rose',
  dots: 'violet',
  shadow: 'strong',
  size: 112,
} as const;

describe('Настройки доски: контракт', () => {
  it('в DTO уходит только пресет и поведение доски: без полей вида', () => {
    
    const prefs = { ...DEFAULT_BOARD_PREFS, themeId: CUSTOM.themeId, appearance: CUSTOM };

    
    const dto = boardPrefsToDto(prefs);

    
    expect(Object.keys(dto).sort()).toEqual([
      'boardTheme',
      'flipBoard',
      'pieceSet',
      'showCoordinates',
    ]);
    expect(dto.boardTheme).toBe(BOARD_THEME_NUMBER.brown);
  });

  it('вид доски переживает круг «префы → DTO + локальный вид → префы»', () => {
    
    const prefs = { ...DEFAULT_BOARD_PREFS, themeId: CUSTOM.themeId, appearance: CUSTOM };
    const { active, dots, shadow, size } = CUSTOM;

    
    const back = boardSettingsToPrefs(boardPrefsToDto(prefs), { active, dots, shadow, size });

    
    expect(back.appearance).toEqual(CUSTOM);
    expect(back.themeId).toBe(CUSTOM.themeId);
  });

  it('локальная настройка перебивает пресет только в своих шкалах', () => {
    
    const dto = {
      boardTheme: BOARD_THEME_NUMBER.green,
      pieceSet: 1,
      flipBoard: false,
      showCoordinates: true,
    };

    
    const prefs = boardSettingsToPrefs(dto, { shadow: 'strong' });

    
    expect(prefs.appearance).toEqual({ ...presetOfAppearance('green'), shadow: 'strong' });
  });

  it('дефолт гостя сходится с дефолтом настроек доски', () => {
    
    expect(boardSettingsToPrefs(DEFAULT_BOARD_SETTINGS)).toEqual(DEFAULT_BOARD_PREFS);
  });

  it('без локальной настройки вид берётся из пресета, а не из дефолта', () => {
    
    const dto = {
      boardTheme: BOARD_THEME_NUMBER.green,
      pieceSet: 1,
      flipBoard: false,
      showCoordinates: true,
    };

    
    const prefs = boardSettingsToPrefs(dto, {});

    
    expect(prefs.appearance).toEqual(presetOfAppearance('green'));
    expect(prefs.showNotation).toBe(true);
  });

  it('мусор в полях откатывается к пресету (профиль — недоверенный вход)', () => {
    
    
    const dto = {
      boardTheme: 999,
      pieceSet: 1,
      flipBoard: false,
      showCoordinates: true,
      cellPalette: 42,
      activeColor: 'синий',
      dotColor: -1,
      pieceShadow: 9,
      pieceScale: 101,
    } as never;

    
    const prefs = boardSettingsToPrefs(dto);

    
    expect(prefs.appearance).toEqual(DEFAULT_BOARD_APPEARANCE);
  });

  it('направление на сервере читается и возвращается, хотя доска его не использует', () => {
    
    const dto = { boardTheme: 1, pieceSet: 1, flipBoard: true, showCoordinates: false };

    
    const prefs = boardSettingsToPrefs(dto);

    
    expect(prefs.boardOrientation).toBe('black');
    expect(boardPrefsToDto(prefs).flipBoard).toBe(true);
  });
});

describe('Набор фигур', () => {
  it('выбор едет в профиль номером и возвращается набором', () => {
    
    const dto = boardPrefsToDto({ ...DEFAULT_BOARD_PREFS, pieceSet: 'minimal' });
    const back = boardSettingsToPrefs({ ...DEFAULT_BOARD_SETTINGS, pieceSet: 2 });

    
    expect(dto.pieceSet).toBe(2);
    expect(back.pieceSet).toBe('minimal');
  });

  it('номера наборов уникальны, а чужой номер — это библиотечный набор', () => {
    
    const numbers = Object.values(BOARD_PIECE_SET_NUMBER);

    
    expect(new Set(numbers).size).toBe(numbers.length);
    expect(BOARD_PIECE_SET_NUMBER).toEqual({
      classic: 1,
      minimal: 2,
      funny: 3,
      'volume-classic': 4,
      'volume-marble': 5,
      'volume-neon': 6,
      'volume-wood': 7,
    });
    expect(boardSettingsToPrefs({ ...DEFAULT_BOARD_SETTINGS, pieceSet: 99 }).pieceSet).toBe(
      'classic',
    );
  });
});

describe('Пресеты внешнего вида', () => {
  it('пресетов не меньше пяти, и среди них есть дерево и зелень', () => {
    
    const palettes = BOARD_PRESETS.map((preset) => preset.themeId);

    
    expect(BOARD_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(palettes).toContain('brown');
    expect(palettes).toContain('green');
    expect(new Set(palettes).size).toBe(BOARD_PRESETS.length);
  });

  it('номера палитр уникальны и не меняются у уже выпущенных', () => {
    
    const numbers = Object.entries(BOARD_THEME_NUMBER);
    
    
    expect(new Set(numbers.map(([, number]) => number)).size).toBe(numbers.length);
    expect(numbers.every(([, number]) => Number.isInteger(number) && number > 0)).toBe(true);
    expect(BOARD_THEME_NUMBER).toMatchObject({
      slate: 1,
      brown: 2,
      green: 3,
      contrast: 4,
      night: 5,
      wood: 6,
      wood4: 7,
      blue: 8,
      grey: 9,
      marble: 10,
    });
  });

  it('каждый пресет едет в профиль одним номером и возвращается своим набором', () => {
    
    for (const preset of BOARD_PRESETS) {
      const { active, dots, shadow, size } = preset;
      const dto = boardPrefsToDto({
        ...DEFAULT_BOARD_PREFS,
        themeId: preset.themeId,
        appearance: preset,
      });
      expect(boardSettingsToPrefs(dto, { active, dots, shadow, size }).appearance).toEqual(preset);
    }
  });
});
