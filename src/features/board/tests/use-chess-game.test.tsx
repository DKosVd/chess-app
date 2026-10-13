import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useChessGame } from '@/features/board/hooks/use-chess-game';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PAWN_FEN = '8/6P1/8/8/8/8/8/k6K w - - 0 1';

describe('Доска: владелец позиции', () => {
  it('объект сохраняет ссылку между рендерами (иначе memo-доска не сработает)', () => {
    
    const { result, rerender } = renderHook(() => useChessGame(START));
    const first = result.current;

    
    rerender();

    
    
    expect(result.current).toBe(first);

    
    act(() => {
      result.current.play('e2e4');
    });

    
    expect(result.current).not.toBe(first);
  });

  it('ход применяется сразу и в состоянии, и в живом инстансе', () => {
    
    const { result } = renderHook(() => useChessGame(START));
    expect(result.current.turn).toBe('w');

    
    let san: string | null = null;
    act(() => {
      san = result.current.play('e2e4')?.san ?? null;
    });

    
    expect(san).toBe('e4');
    expect(result.current.currentFen()).toBe(result.current.fen);
    expect(result.current.turn).toBe('b');
    expect(result.current.sanHistory).toEqual(['e4']);
    expect(result.current.currentSans()).toEqual(['e4']);
    expect(result.current.moveHistory).toHaveLength(1);
  });

  it('нелегальный ход не меняет ни историю, ни позицию', () => {
    
    const { result } = renderHook(() => useChessGame(START));

    
    let move: unknown = 'не вызывалось';
    act(() => {
      move = result.current.play('e2e5');
    });

    
    expect(move).toBeNull();
    expect(result.current.currentSans()).toEqual([]);
    expect(result.current.currentFen()).toBe(START);
  });

  it('tryMove проверяет ход, не двигая позицию', () => {
    
    const { result } = renderHook(() => useChessGame(START));

    
    expect(result.current.tryMove('g1f3')?.san).toBe('Nf3');
    expect(result.current.currentSans()).toEqual([]);
    expect(result.current.currentFen()).toBe(START);

    
    expect(result.current.tryMove('g1g4')).toBeNull();
  });

  it('стартовая линия проигрывается при создании', () => {
    
    const { result } = renderHook(() => useChessGame(START, ['e2e4', 'e7e5']));

    
    expect(result.current.sanHistory).toEqual(['e4', 'e5']);
    expect(result.current.turn).toBe('w');
  });

  it('setPosition и setLine сбрасывают историю под новую задачу', () => {
    
    const { result } = renderHook(() => useChessGame(START));
    act(() => result.current.play('e2e4'));

    
    act(() => result.current.setPosition(PAWN_FEN));

    
    expect(result.current.sanHistory).toEqual([]);
    expect(result.current.pieceAt('g7')).toEqual({ type: 'p', color: 'w' });

    
    act(() => result.current.setLine(START, ['e2e4', 'e7e5']));

    
    expect(result.current.sanHistory).toEqual(['e4', 'e5']);
  });

  it('truncateTo обрезает линию до нужного полухода', () => {
    
    const { result } = renderHook(() => useChessGame(START, ['e2e4', 'e7e5', 'g1f3']));
    expect(result.current.currentSans()).toEqual(['e4', 'e5', 'Nf3']);

    
    act(() => result.current.truncateTo(1));

    
    expect(result.current.currentSans()).toEqual(['e4']);
    expect(result.current.turn).toBe('b');
    expect(result.current.legalTargetsFrom('e7')).toContain('e5');
  });

  it('смена стартового FEN снаружи пересоздаёт игру', () => {
    
    const { result, rerender } = renderHook(({ fen }) => useChessGame(fen), {
      initialProps: { fen: START },
    });
    act(() => result.current.play('e2e4'));

    
    rerender({ fen: PAWN_FEN });

    
    expect(result.current.fen).toBe(PAWN_FEN);
    expect(result.current.currentSans()).toEqual([]);
  });

  it('pieceAt и legalTargetsFrom отвечают про текущую позицию', () => {
    
    const { result } = renderHook(() => useChessGame(START));

    
    expect(result.current.pieceAt('e1')).toEqual({ type: 'k', color: 'w' });
    expect(result.current.pieceAt('e4')).toBeNull();
    expect(result.current.pieceAt('zz')).toBeNull();

    
    expect(result.current.legalTargetsFrom('a1')).toEqual([]);
    expect(result.current.legalTargetsFrom('e2').sort()).toEqual(['e3', 'e4']);
  });
});

describe('Доска: откат хода (revert)', () => {
  it('возвращает позицию обратным ходом, а не подменой FEN', () => {
    
    const { result } = renderHook(() => useChessGame(START));
    act(() => result.current.play('e2e4'));
    const afterE4 = result.current.fen;
    act(() => result.current.play('e7e5'));

    
    let undone = false;
    act(() => {
      undone = result.current.revert();
    });

    
    expect(undone).toBe(true);
    expect(result.current.fen).toBe(afterE4);
    expect(result.current.currentSans()).toEqual(['e4']);
    expect(result.current.turn).toBe('b');
    
    expect(result.current.pieceAt('e7')).toEqual({ type: 'p', color: 'b' });
    expect(result.current.pieceAt('e5')).toBeNull();
  });

  it('откатывать нечего — позиция стоит, откат не засчитан', () => {
    
    const { result } = renderHook(() => useChessGame(START));

    
    let undone = true;
    act(() => {
      undone = result.current.revert();
    });

    
    expect(undone).toBe(false);
    expect(result.current.fen).toBe(START);
    expect(result.current.currentSans()).toEqual([]);
  });

  it('откат отменяет запланированный ответ соперника', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() => useChessGame(START));
    act(() => result.current.play('e2e4'));
    act(() => result.current.playSequence(['e7e5'], 220));

    
    act(() => {
      result.current.revert();
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.currentSans()).toEqual([]);
    expect(result.current.fen).toBe(START);
    vi.useRealTimers();
  });
});

describe('Доска: отложенные авто-ответы (playSequence)', () => {
  it('играет ходы по очереди с паузой и сообщает о конце цепочки', () => {
    
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { result } = renderHook(() => useChessGame(START));

    
    act(() => {
      result.current.playSequence(['e2e4', 'e7e5'], 220, onDone);
    });

    
    expect(result.current.currentSans()).toEqual([]);
    expect(onDone).not.toHaveBeenCalled();

    
    act(() => {
      vi.advanceTimersByTime(220);
    });
    expect(result.current.currentSans()).toEqual(['e4']);
    expect(onDone).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(220);
    });
    expect(result.current.currentSans()).toEqual(['e4', 'e5']);
    expect(onDone).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('пустая цепочка сразу сообщает о конце', () => {
    
    const onDone = vi.fn();
    const { result } = renderHook(() => useChessGame(START));
    act(() => {
      result.current.playSequence([], 220, onDone);
    });

    
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(result.current.currentSans()).toEqual([]);
  });

  it('смена позиции отменяет цепочку — ответ из прошлой позиции не догоняет', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() => useChessGame(START));
    act(() => {
      result.current.playSequence(['e7e5'], 220);
    });

    
    act(() => {
      result.current.setPosition(PAWN_FEN);
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.fen).toBe(PAWN_FEN);
    expect(result.current.currentSans()).toEqual([]);
    vi.useRealTimers();
  });

  it('свой ход отменяет цепочку — очередь не играет поверх игрока', () => {
    
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { result } = renderHook(() => useChessGame(PAWN_FEN));
    act(() => {
      result.current.playSequence(['g7g8q'], 220, onDone);
    });

    
    act(() => {
      result.current.play('g7g8q');
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.currentSans()).toEqual(['g8=Q']);
    expect(onDone).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('cancelSequence останавливает цепочку и до конца доски не доходит', () => {
    
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { result } = renderHook(() => useChessGame(START));
    act(() => {
      result.current.playSequence(['e2e4', 'e7e5'], 220, onDone);
    });

    
    act(() => {
      result.current.cancelSequence();
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.currentSans()).toEqual([]);
    expect(onDone).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
