import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EMPTY_SQUARE_STYLES } from '@/features/board/utils/board-marks';
import { ARROW_COLORS } from '@/features/board/constants';
import { useBoardMarks } from '@/features/board/hooks/use-board-marks';



const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('Метки доски: стабильность ссылок', () => {
  it('без предшествующего mouseDown рисует тем же зелёным цветом', () => {
    
    const { result } = renderHook(() => useBoardMarks(FEN));

    
    act(() => result.current.toggleMark('d5'));

    
    expect(result.current.styles.d5?.boxShadow).toContain(ARROW_COLORS.success);
  });
  it('без меток отдаёт общий пустой слой и не пересоздаёт его', () => {
    
    const { result, rerender } = renderHook(() => useBoardMarks(FEN));

    
    rerender();

    
    expect(result.current.styles).toBe(EMPTY_SQUARE_STYLES);
  });

  it('после метки стили живут до следующего изменения меток', () => {
    
    const { result, rerender } = renderHook(() => useBoardMarks(FEN));

    
    act(() => result.current.toggleMark('e4'));
    const painted = result.current.styles;

    
    expect(painted.e4?.boxShadow).toContain(ARROW_COLORS.success);
    rerender();
    expect(result.current.styles).toBe(painted);

    
    act(() => result.current.toggleMark('e4'));

    
    expect(result.current.styles).toBe(EMPTY_SQUARE_STYLES);
  });

  it('после смены позиции старые метки не рисуются и ссылка пустая', () => {
    
    const { result, rerender } = renderHook(({ fen }) => useBoardMarks(fen), {
      initialProps: { fen: FEN },
    });
    act(() => result.current.toggleMark('e4'));

    
    rerender({ fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1' });

    
    expect(result.current.styles).toBe(EMPTY_SQUARE_STYLES);
  });
});
