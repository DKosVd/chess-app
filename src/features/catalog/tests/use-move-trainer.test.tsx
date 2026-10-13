import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { play } from '@/features/board/utils/chess-utils';
import { BOARD_ANIMATION_MS } from '@/features/board/constants';
import { courseLine, type CourseLine } from '@/features/catalog/utils/course-line';
import { useMoveTrainer } from '@/features/catalog/hooks/use-move-trainer';




function lineOf(pgn: string, color: string): CourseLine {
  const line = courseLine({ pgn }, color);
  if (!line) throw new Error(`Линия «${pgn}» не собралась`);
  return line;
}


function fenAfter(fen: string, uci: string): string {
  const next = play(fen, uci);
  if (!next) throw new Error(`Ход ${uci} в тесте нелегален`);
  return next.fen;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('Тренажёр: прелюдия линии', () => {
  it('чужой ход до первого своего играется на доске кадром, а не подставляется позицией', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'BLACK');

    
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.userColor).toBe('b');

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });

    
    expect(result.current.fen).toBe(fenAfter(line.fen, 'e2e4'));
  });

  it('свой ход прелюдию не перезапускает: линия идёт вперёд, а не назад', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'BLACK');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    const afterPrelude = result.current.fen;
    const played = fenAfter(afterPrelude, 'e7e5');

    
    let accepted = false;
    act(() => {
      accepted = result.current.makeDrop('e7', 'e5', 'bp');
    });

    
    expect(accepted).toBe(true);
    expect(result.current.fen).toBe(played);

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS * 3);
    });

    
    expect(result.current.fen).toBe(played);
  });

  it('линия без прелюдии открывается на своём ходу и не ждёт кадра', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'WHITE');

    
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.userColor).toBe('w');
  });
});

describe('Тренажёр: окно подсказки', () => {
  it('пока подсказка показывает ход, доска хода не принимает, а потом откат возвращает позицию', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined, { firstPass: true }));

    
    act(() => {
      result.current.revealMove();
    });
    const shown = result.current.fen;
    expect(shown).toBe(fenAfter(line.fen, 'e2e4'));

    
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('d2', 'd4', 'wp');
    });

    
    
    
    expect(accepted).toBe(false);
    expect(result.current.fen).toBe(shown);

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS * 3);
    });

    
    expect(result.current.fen).toBe(line.fen);
  });
});
