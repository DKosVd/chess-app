import { describe, expect, it } from 'vitest';
import {
  BOARD_SIZE_FLOOR_PX,
  BOARD_SIZE_MAX_PX,
  BOARD_SIZE_MIN_PX,
  BOARD_SIZE_MIN_SHARE,
  boardSizeLimits,
  clampBoardSize,
  readStoredBoardSize,
  sanitizeBoardSize,
  useBoardSizeStore,
} from '@/features/board/utils/board-size';



describe('Размер доски: шкала и значение из хранилища', () => {
  it('без сохранённого значения доска стоит по раскладке', () => {
    expect(sanitizeBoardSize(undefined)).toBeNull();
    
    expect(readStoredBoardSize()).toBeNull();
  });

  it('мусор в хранилище — размер раскладки, а не сломанный стиль', () => {
    
    for (const raw of ['700', Number.NaN, Number.POSITIVE_INFINITY, null, {}, [700]]) {
      expect(sanitizeBoardSize(raw)).toBeNull();
    }
  });

  it('значение вне шкалы прижимается к её границе, дробное — округляется', () => {
    
    expect(sanitizeBoardSize(10)).toBe(BOARD_SIZE_FLOOR_PX);
    expect(sanitizeBoardSize(BOARD_SIZE_FLOOR_PX - 1)).toBe(BOARD_SIZE_FLOOR_PX);
    expect(sanitizeBoardSize(BOARD_SIZE_FLOOR_PX + 1)).toBe(BOARD_SIZE_FLOOR_PX + 1);
    expect(sanitizeBoardSize(5000)).toBe(BOARD_SIZE_MAX_PX);
    expect(sanitizeBoardSize(700.4)).toBe(700);
  });

  it('границы шкалы держит и сама запись', () => {
    
    useBoardSizeStore.getState().setSize(10);
    expect(useBoardSizeStore.getState().size).toBe(BOARD_SIZE_MIN_PX);
    useBoardSizeStore.getState().setSize(9000);
    expect(useBoardSizeStore.getState().size).toBe(BOARD_SIZE_MAX_PX);

    
    useBoardSizeStore.getState().setSize(null);
    expect(useBoardSizeStore.getState().size).toBeNull();
    expect(clampBoardSize(700.6)).toBe(701);
  });
});

describe('Размер доски: границы тяги считаются от раскладки', () => {
  it('максимум — ширина раскладки, минимум — её половина, но не ниже пола', () => {
    
    const limits = boardSizeLimits(700);

    
    expect(limits.max).toBe(700);
    expect(limits.min).toBe(BOARD_SIZE_FLOOR_PX);
  });

  it('у широкой раскладки минимум — её половина: она уже выше пола', () => {
    
    const limits = boardSizeLimits(1600);

    
    expect(limits.min).toBe(Math.round(1600 * BOARD_SIZE_MIN_SHARE));
  });

  it('у раскладки уже пола тяга остаётся рабочей: пол уступает ширине', () => {
    
    const limits = boardSizeLimits(366);

    
    
    expect(limits.max).toBe(366);
    expect(limits.min).toBe(BOARD_SIZE_MIN_PX);
    expect(limits.min).toBeLessThan(BOARD_SIZE_FLOOR_PX);
  });

  it('максимум зависит от раскладки, а не от текущего размера доски', () => {
    
    
    const fromSmall = boardSizeLimits(700);
    const fromLarge = boardSizeLimits(700);

    
    expect(fromSmall).toEqual(fromLarge);
    expect(fromSmall.max).toBe(700);
  });

  it('раскладка не измерена — работает абсолютная шкала', () => {
    
    const limits = boardSizeLimits(0);

    
    expect(limits).toEqual({
      min: Math.round(BOARD_SIZE_MAX_PX * BOARD_SIZE_MIN_SHARE),
      max: BOARD_SIZE_MAX_PX,
    });
  });

  it('очень узкая раскладка не опускает границы ниже шкалы', () => {
    
    const limits = boardSizeLimits(100);

    
    expect(limits).toEqual({ min: BOARD_SIZE_MIN_PX, max: BOARD_SIZE_MIN_PX });
  });

  it('дробную ширину раскладки округляет, минимум считает от округлённого максимума', () => {
    
    const limits = boardSizeLimits(1601.6);

    
    expect(limits.max).toBe(1602);
    expect(limits.min).toBe(Math.round(1602 * BOARD_SIZE_MIN_SHARE));
  });
});
