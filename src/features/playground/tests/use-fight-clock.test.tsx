import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFightClock } from '@/features/playground/hooks/use-fight-clock';


const CONTROL = { minutes: 1, incrementSeconds: 5 };

afterEach(() => {
  vi.useRealTimers();
});

describe('Часы боя: ход времени', () => {
  it('идут у той стороны, чей ход, и не трогают чужие', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() =>
      useFightClock({ control: CONTROL, turn: 'w', running: true, onFlag: vi.fn() }),
    );

    
    act(() => vi.advanceTimersByTime(5_000));

    
    expect(result.current.left.w).toBe(55_000);
    expect(result.current.left.b).toBe(60_000);
    expect(result.current.runningSide).toBe('w');
  });

  it('прибавка за ход возвращает время тому, кто сходил', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() =>
      useFightClock({ control: CONTROL, turn: 'w', running: true, onFlag: vi.fn() }),
    );
    act(() => vi.advanceTimersByTime(6_000));

    
    act(() => result.current.addIncrement('w'));

    
    expect(result.current.left.w).toBe(59_000);
    
    expect(result.current.left.b).toBe(60_000);
  });

  it('партия кончилась или ещё не началась — часы стоят', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() =>
      useFightClock({ control: CONTROL, turn: 'w', running: false, onFlag: vi.fn() }),
    );

    
    act(() => vi.advanceTimersByTime(10_000));

    
    expect(result.current.left.w).toBe(60_000);
    expect(result.current.runningSide).toBeNull();
  });

  it('флаг упал — исход отдан один раз, а не каждый тик', () => {
    
    vi.useFakeTimers();
    const onFlag = vi.fn();
    const { result } = renderHook(() =>
      useFightClock({ control: CONTROL, turn: 'w', running: true, onFlag }),
    );

    
    act(() => vi.advanceTimersByTime(61_000));
    act(() => vi.advanceTimersByTime(5_000));

    
    expect(result.current.left.w).toBe(0);
    expect(onFlag).toHaveBeenCalledTimes(1);
    expect(onFlag).toHaveBeenCalledWith('w');
  });

  it('нет пресета — часов нет вовсе', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() =>
      useFightClock({ control: null, turn: 'w', running: true, onFlag: vi.fn() }),
    );

    
    act(() => vi.advanceTimersByTime(5_000));

    
    expect(result.current.control).toBeNull();
    expect(result.current.runningSide).toBeNull();
  });

  it('новый бой — полное время снова', () => {
    
    vi.useFakeTimers();
    const { result } = renderHook(() =>
      useFightClock({ control: CONTROL, turn: 'w', running: true, onFlag: vi.fn() }),
    );
    act(() => vi.advanceTimersByTime(20_000));

    
    act(() => result.current.reset());

    
    expect(result.current.left).toEqual({ w: 60_000, b: 60_000 });
  });
});
