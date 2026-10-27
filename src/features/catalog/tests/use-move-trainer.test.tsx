import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { play } from '@/features/board/utils/chess-utils';
import { courseLine, type CourseLine } from '@/features/catalog/utils/course-line';
import { useMoveTrainer } from '@/features/catalog/hooks/use-move-trainer';
import { DEMO_GAP_MS, HINT_SHOW_MS, LINE_STEP_MS } from '@/features/catalog/constants';
import { WRONG_REVERT_MS } from '@/features/board/constants';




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
      vi.advanceTimersByTime(LINE_STEP_MS);
    });

    
    expect(result.current.fen).toBe(fenAfter(line.fen, 'e2e4'));
  });

  it('свой ход прелюдию не перезапускает: линия идёт вперёд, а не назад', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'BLACK');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));
    act(() => {
      vi.advanceTimersByTime(LINE_STEP_MS);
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
      vi.advanceTimersByTime(LINE_STEP_MS * 3);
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
  it('подсказка не блокирует ввод: показ снимается, а ход идёт по настоящей позиции', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined, { firstPass: true }));

    
    act(() => {
      result.current.revealMove();
      vi.advanceTimersByTime(0);
    });
    expect(result.current.fen).toBe(fenAfter(line.fen, 'e2e4'));

    
    act(() => {
      result.current.selectSquare('g1');
    });

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.squareStyles.g1).toBeDefined();
  });
});

describe('Тренажёр: первый проход показывает ход', () => {
  it('в первом проходе ход показывается сам: доска едет туда и обратно', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined, { firstPass: true }));

    
    expect(result.current.fen).toBe(line.fen);

    
    act(() => {
      vi.advanceTimersByTime(DEMO_GAP_MS);
    });

    
    expect(result.current.fen).toBe(fenAfter(line.fen, 'e2e4'));

    
    act(() => {
      vi.advanceTimersByTime(HINT_SHOW_MS);
    });

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.result).toBeNull();
  });

  it('повторный проход молчит: там линия проверяется, а не показывается', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));

    
    act(() => {
      vi.advanceTimersByTime(LINE_STEP_MS * 10);
    });

    
    expect(result.current.fen).toBe(line.fen);
  });

  it('следующий ход линии тоже показывается, когда предыдущий сыгран', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5 2. Nf3', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined, { firstPass: true }));

    
    act(() => {
      vi.advanceTimersByTime(DEMO_GAP_MS + HINT_SHOW_MS);
    });
    expect(result.current.fen).toBe(line.fen);

    
    act(() => {
      result.current.makeDrop('e2', 'e4', 'wp');
      vi.advanceTimersByTime(LINE_STEP_MS);
    });
    const afterReply = result.current.fen;
    expect(afterReply).toBe(fenAfter(fenAfter(line.fen, 'e2e4'), 'e7e5'));

    
    act(() => {
      vi.advanceTimersByTime(DEMO_GAP_MS);
    });

    
    expect(result.current.fen).toBe(fenAfter(afterReply, 'g1f3'));

    
    act(() => {
      vi.advanceTimersByTime(HINT_SHOW_MS);
    });
    expect(result.current.fen).toBe(afterReply);
  });

  it('ход во время показа принимается: показ снимается, а не съедает ввод', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined, { firstPass: true }));
    act(() => {
      vi.advanceTimersByTime(DEMO_GAP_MS);
    });
    expect(result.current.fen).toBe(fenAfter(line.fen, 'e2e4'));

    
    let accepted = false;
    act(() => {
      accepted = result.current.makeDrop('g1', 'f3', 'wn');
    });

    
    
    expect(accepted).toBe(true);
    expect(result.current.feedback).toBe('wrong');
    expect(result.current.fen).toBe(fenAfter(line.fen, 'g1f3'));
    expect(result.current.mistakes).toBe(0);

    
    act(() => {
      vi.advanceTimersByTime(WRONG_REVERT_MS);
    });

    
    expect(result.current.fen).toBe(line.fen);
  });

  it('повтор показанного хода зачитывает линию: клик по клетке показа считается по настоящей', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const onComplete = vi.fn();
    const { result } = renderHook(() => useMoveTrainer(line, onComplete, { firstPass: true }));
    act(() => {
      vi.advanceTimersByTime(DEMO_GAP_MS);
    });

    
    act(() => {
      result.current.selectSquare('e4');
    });

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.squareStyles.e2).toBeDefined();

    
    act(() => {
      result.current.selectSquare('e4');
      vi.advanceTimersByTime(LINE_STEP_MS * 4);
    });

    
    expect(onComplete).toHaveBeenCalledWith({ perfect: true, mistakes: 0 });
  });
});

describe('Тренажёр: глубина самотеста', () => {
  
  const LONG_LINE = '1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5';

  it('глубина обрезает прогон: линия кончается на N-м спрошенном ходе', () => {
    
    vi.useFakeTimers();
    const line = lineOf(LONG_LINE, 'WHITE');
    const onComplete = vi.fn();
    const { result } = renderHook(() => useMoveTrainer(line, onComplete, { depthMoves: 1 }));

    
    act(() => {
      result.current.makeDrop('e2', 'e4', 'wp');
    });
    act(() => {
      vi.advanceTimersByTime(LINE_STEP_MS * 4);
    });

    
    expect(onComplete).toHaveBeenCalledWith({ perfect: true, mistakes: 0 });
  });

  it('без глубины та же линия идёт дальше первого хода', () => {
    
    vi.useFakeTimers();
    const line = lineOf(LONG_LINE, 'WHITE');
    const onComplete = vi.fn();
    const { result } = renderHook(() => useMoveTrainer(line, onComplete));

    
    act(() => {
      result.current.makeDrop('e2', 'e4', 'wp');
    });
    act(() => {
      vi.advanceTimersByTime(LINE_STEP_MS * 4);
    });

    
    expect(onComplete).not.toHaveBeenCalled();
    expect(result.current.phase).toBe('running');
  });
});

describe('Тренажёр: теоретическая линия', () => {
  it('прогона нет: линия сразу «пройдена», реп не уходит', () => {
    
    const line = lineOf('1. e4 e5 2. Nf3', 'WHITE');
    const onComplete = vi.fn();

    
    const { result } = renderHook(() => useMoveTrainer(line, onComplete, { kind: 'theoretic' }));

    
    expect(result.current.phase).toBe('done');
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('без типа та же линия спрашивает ключевой ход', () => {
    
    const line = lineOf('1. e4 e5 2. Nf3', 'WHITE');

    
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));

    
    expect(result.current.phase).toBe('running');
  });
});

describe('Тренажёр: линия-задача', () => {
  it('задачу не показывают: автопоказа нет, но подсказка доступна', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'WHITE');
    const { result } = renderHook(() =>
      useMoveTrainer(line, () => undefined, { kind: 'exercise' }),
    );

    
    act(() => {
      vi.advanceTimersByTime(DEMO_GAP_MS * 2);
    });

    
    expect(result.current.fen).toBe(line.fen);
    
    expect(result.current.canHint).toBe(true);

    
    act(() => {
      result.current.revealMove();
      vi.advanceTimersByTime(0);
    });

    
    expect(result.current.fen).toBe(fenAfter(line.fen, 'e2e4'));
    act(() => {
      vi.advanceTimersByTime(HINT_SHOW_MS);
    });
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.result).toBeNull();
  });

  it('саб-линия — «почти правильное» решение: ход откатывается, ошибки нет', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 (1. d4) e5', 'WHITE');
    const { result } = renderHook(() =>
      useMoveTrainer(line, () => undefined, { kind: 'exercise' }),
    );

    
    let accepted = false;
    act(() => {
      accepted = result.current.makeDrop('d2', 'd4', 'wp');
    });

    
    expect(accepted).toBe(true);
    expect(result.current.feedback).toBe('alternative');
    expect(result.current.mistakes).toBe(0);
    
    expect(result.current.fen).toBe(fenAfter(line.fen, 'd2d4'));

    
    act(() => {
      vi.advanceTimersByTime(HINT_SHOW_MS);
    });

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.phase).toBe('running');
  });

  it('неверный ход в задаче играется и откатывается: ошибка на фигуре', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'WHITE');
    const { result } = renderHook(() =>
      useMoveTrainer(line, () => undefined, { kind: 'exercise' }),
    );

    
    act(() => {
      result.current.makeDrop('g1', 'f3', 'wn');
    });

    
    expect(result.current.feedback).toBe('wrong');
    expect(result.current.mistakes).toBe(1);
    expect(result.current.lastMoveMark).toEqual({ square: 'f3', verdict: 'wrong' });
    expect(result.current.fen).toBe(fenAfter(line.fen, 'g1f3'));

    
    act(() => {
      vi.advanceTimersByTime(WRONG_REVERT_MS);
    });

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.lastMoveMark).toBeNull();
    expect(result.current.phase).toBe('running');
  });

  it('в повторении альтернатива не принимается: там проверка, а не задача', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 (1. d4) e5', 'WHITE');
    const { result } = renderHook(() => useMoveTrainer(line, () => undefined));

    
    act(() => {
      result.current.makeDrop('d2', 'd4', 'wp');
    });

    
    expect(result.current.feedback).toBe('wrong');
    expect(result.current.mistakes).toBe(1);
    expect(result.current.lastMoveMark).toEqual({ square: 'd4', verdict: 'wrong' });
  });

  it('подсказка снимает зачёт: проход без ошибок, но не «без ошибок»', () => {
    
    
    
    vi.useFakeTimers();
    const line = lineOf('1. e4', 'WHITE');
    const onComplete = vi.fn();
    const { result } = renderHook(() => useMoveTrainer(line, onComplete, { kind: 'exercise' }));

    
    act(() => {
      result.current.revealMove();
      vi.advanceTimersByTime(HINT_SHOW_MS);
    });
    expect(result.current.hinted).toBe(true);
    act(() => {
      result.current.makeDrop('e2', 'e4', 'wp');
      vi.advanceTimersByTime(LINE_STEP_MS * 4);
    });

    
    expect(onComplete).toHaveBeenCalledWith({ perfect: false, mistakes: 0 });
  });

  it('«Показать решение» сразу закрывает задачу как нерешённую', () => {
    
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5 2. Nf3', 'WHITE');
    const onComplete = vi.fn();
    const { result } = renderHook(() => useMoveTrainer(line, onComplete, { kind: 'exercise' }));

    
    act(() => {
      result.current.revealSolution();
    });

    
    
    expect(result.current.revealed).toBe(true);
    expect(result.current.phase).toBe('done');
    expect(onComplete).toHaveBeenCalledWith({ perfect: false, mistakes: 0 });

    
    act(() => {
      result.current.reset();
      vi.advanceTimersByTime(LINE_STEP_MS * 2);
    });

    
    expect(result.current.revealed).toBe(false);
    expect(result.current.phase).toBe('running');
  });

  it('у повторения «Показать решение» ничего не делает: там проверка', () => {
    
    vi.useFakeTimers();
    const line = lineOf('1. e4 e5', 'WHITE');
    const onComplete = vi.fn();
    const { result } = renderHook(() => useMoveTrainer(line, onComplete));

    
    act(() => {
      result.current.revealSolution();
      vi.advanceTimersByTime(LINE_STEP_MS * 5);
    });

    
    expect(result.current.revealed).toBe(false);
    expect(result.current.phase).toBe('running');
    expect(onComplete).not.toHaveBeenCalled();
  });
});
