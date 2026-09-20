import { describe, expect, it } from 'vitest';
import {
  BOARD_PRESETS,
  BOARD_THEME_NUMBER,
  DEFAULT_BOARD_APPEARANCE,
  DEFAULT_BOARD_PREFS,
  boardPrefsToDto,
  boardSettingsToPrefs,
  presetOfAppearance,
} from './profile';




const CUSTOM = {
  themeId: 'brown',
  active: 'rose',
  dots: 'violet',
  shadow: 'strong',
  size: 'l',
} as const;

describe('Настройки доски: числа контракта', () => {
  it('вид доски переживает круг «префы → DTO → префы»', () => {
    
    const prefs = { ...DEFAULT_BOARD_PREFS, themeId: CUSTOM.themeId, appearance: CUSTOM };

    
    const dto = boardPrefsToDto(prefs);
    const back = boardSettingsToPrefs(dto);

    
    expect(dto.boardTheme).toBe(BOARD_THEME_NUMBER.brown);
    expect(back.appearance).toEqual(CUSTOM);
    expect(back.themeId).toBe(CUSTOM.themeId);
  });

  it('без полей внешнего вида вид берётся из пресета, а не из дефолта', () => {
    
    const dto = {
      boardTheme: BOARD_THEME_NUMBER.green,
      pieceSet: 1,
      flipBoard: false,
      showCoordinates: true,
    };

    
    const prefs = boardSettingsToPrefs(dto);

    
    expect(prefs.appearance).toEqual(presetOfAppearance('green'));
    expect(prefs.showNotation).toBe(true);
  });

  it('мусор в полях откатывается к пресету (хранилище — недоверенный вход)', () => {
    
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

describe('Пресеты внешнего вида', () => {
  it('пресетов не меньше пяти, и среди них есть дерево и зелень', () => {
    
    const palettes = BOARD_PRESETS.map((preset) => preset.themeId);

    
    expect(BOARD_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(palettes).toContain('brown');
    expect(palettes).toContain('green');
    expect(new Set(palettes).size).toBe(BOARD_PRESETS.length);
  });

  it('каждый пресет сохраняется и читается обратно тем же набором', () => {
    
    for (const preset of BOARD_PRESETS) {
      const dto = boardPrefsToDto({
        ...DEFAULT_BOARD_PREFS,
        themeId: preset.themeId,
        appearance: preset,
      });
      expect(boardSettingsToPrefs(dto).appearance).toEqual(preset);
    }
  });
});
