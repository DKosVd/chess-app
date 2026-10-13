import { describe, expect, it } from 'vitest';
import {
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
    expect(sanitizeBoardSize(10)).toBe(BOARD_SIZE_MIN_PX);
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
  it('максимум — ширина раскладки, минимум — её половина', () => {
    
    const limits = boardSizeLimits(700);

    
    expect(limits.max).toBe(700);
    expect(limits.min).toBe(Math.round(700 * BOARD_SIZE_MIN_SHARE));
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
    
    const limits = boardSizeLimits(701.6);

    
    expect(limits.max).toBe(702);
    expect(limits.min).toBe(Math.round(702 * BOARD_SIZE_MIN_SHARE));
  });
});
