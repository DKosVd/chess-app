import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { play } from '@/features/board/utils/chess-utils';
import { historyStepId } from '@/features/board/utils/sequence-tokens';
import type { CourseLine } from '@/features/catalog/utils/course-line';
import { useLineView } from '@/features/catalog/hooks/use-line-view';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';


const LINE: CourseLine = {
  fen: START,
  side: 'w',
  plies: [
    { san: 'e4', uci: 'e2e4', key: true, comment: 'захват центра', evaluation: '⩱' },
    {
      san: 'e5',
      uci: 'e7e5',
      key: false,
      glyph: '?!',
      
      markup: {
        arrows: [{ from: 'e7', to: 'e5', color: 'green' }],
        squares: [{ square: 'd5', color: 'yellow' }],
      },
    },
    { san: 'Nf3', uci: 'g1f3', key: true },
  ],
};


function fenAfter(ply: number): string {
  let fen = START;
  for (let i = 0; i < ply; i += 1) {
    const next = play(fen, LINE.plies[i].uci);
    if (!next) throw new Error(`Полуход ${i + 1} не проигрывается`);
    fen = next.fen;
  }
  return fen;
}


const TRAINING = { fen: fenAfter(2), currentId: historyStepId(3), ply: 2, finished: false };


const PASSED = {
  fen: fenAfter(LINE.plies.length),
  currentId: historyStepId(LINE.plies.length + 1),
  ply: LINE.plies.length,
  finished: true,
};

describe('Линия курса: тренировка', () => {
  it('ходы скрыты, доска — позиция решения, перемотки нет', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));

    
    expect(result.current.reading).toBe(false);
    expect(result.current.tokens).toEqual([]);
    expect(result.current.onJump).toBeUndefined();
    expect(result.current.nav).toBeNull();
    
    expect(result.current.fen).toBe(TRAINING.fen);
    expect(result.current.currentId).toBe(TRAINING.currentId);
    expect(result.current.interactive).toBe(true);
    expect(result.current.lastMove).toBeNull();
  });

  it('клавиши листания в тренировке ничего не двигают', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));

    
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    fireEvent.keyDown(window, { key: 'Home' });
    fireEvent.keyDown(window, { key: 'End' });

    
    expect(result.current.reading).toBe(false);
    expect(result.current.fen).toBe(TRAINING.fen);
  });
});

describe('Линия курса: чтение', () => {
  it('включается с хода тренировки, показывает линию и выключается той же кнопкой', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));
    act(() => result.current.toggle());

    
    expect(result.current.reading).toBe(true);
    expect(result.current.fen).toBe(TRAINING.fen);
    
    
    expect(result.current.currentId).toBe(historyStepId(TRAINING.ply));
    expect(result.current.tokens.length).toBeGreaterThan(0);
    expect(result.current.onJump).toBeTypeOf('function');
    expect(result.current.interactive).toBe(false);
    expect(result.current.nav).not.toBeNull();

    
    act(() => result.current.toggle());

    
    expect(result.current.reading).toBe(false);
    expect(result.current.fen).toBe(TRAINING.fen);
    expect(result.current.tokens).toEqual([]);
  });

  it('перемотка ходит по линии, клавишами в том числе, и не выходит за границы', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));
    act(() => result.current.toggle());

    
    act(() => result.current.nav?.toPrev());

    
    expect(result.current.nav?.ply).toBe(1);
    expect(result.current.currentId).toBe(historyStepId(1));
    expect(result.current.lastMove).toEqual({ from: 'e2', to: 'e4' });

    
    act(() => result.current.nav?.toPrev());
    act(() => result.current.nav?.toPrev());

    
    expect(result.current.nav?.ply).toBe(0);
    expect(result.current.nav?.canPrev).toBe(false);
    expect(result.current.currentId).toBeNull();
    expect(result.current.lastMove).toBeNull();

    
    fireEvent.keyDown(window, { key: 'End' });

    
    expect(result.current.nav?.ply).toBe(LINE.plies.length);
    expect(result.current.nav?.canNext).toBe(false);

    
    fireEvent.keyDown(window, { key: 'ArrowRight' });

    
    expect(result.current.nav?.ply).toBe(LINE.plies.length);
  });

  it('в чтении видно всё содержимое линии, даже если она не пройдена', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));
    act(() => result.current.toggle());

    
    
    
    expect(result.current.reading).toBe(true);
    expect(result.current.tokens.find((token) => token.kind === 'comment')).toMatchObject({
      text: 'захват центра',
      placement: 'after',
    });
    expect(
      result.current.tokens.find((token) => token.kind === 'move' && token.san === 'e4'),
    ).toMatchObject({ evaluation: '⩱' });
    expect(
      result.current.tokens.find((token) => token.kind === 'move' && token.san === 'e5'),
    ).toMatchObject({ glyph: '?!' });

    
    
    expect(result.current.nav?.ply).toBe(TRAINING.ply);

    
    expect(result.current.arrows).toEqual([
      { startSquare: 'e7', endSquare: 'e5', color: expect.any(String) },
    ]);
    expect(result.current.squareStyles.d5).toBeTruthy();
  });

  it('до прохождения список не открывается сам', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));

    
    expect(result.current.reading).toBe(false);
    expect(result.current.tokens).toEqual([]);
  });

  it('пройденная линия открывается сама, с материалом и разметкой', () => {
    
    const { result } = renderHook(() => useLineView(LINE, PASSED));

    
    expect(result.current.reading).toBe(true);
    expect(result.current.fen).toBe(PASSED.fen);
    expect(result.current.nav?.ply).toBe(LINE.plies.length);

    
    expect(result.current.tokens.find((token) => token.kind === 'comment')).toMatchObject({
      text: 'захват центра',
      placement: 'after',
    });
    expect(
      result.current.tokens.find((token) => token.kind === 'move' && token.san === 'e4'),
    ).toMatchObject({ evaluation: '⩱' });
    expect(
      result.current.tokens.find((token) => token.kind === 'move' && token.san === 'e5'),
    ).toMatchObject({ glyph: '?!' });

    
    act(() => result.current.nav?.toPrev());

    
    expect(result.current.arrows).toEqual([
      { startSquare: 'e7', endSquare: 'e5', color: expect.any(String) },
    ]);
    expect(result.current.squareStyles.d5).toBeTruthy();
  });

  it('закрытая вручную пройденная линия сама не возвращается, а закрывает её та же кнопка', () => {
    
    const { result } = renderHook(() => useLineView(LINE, PASSED));
    expect(result.current.reading).toBe(true);

    
    act(() => result.current.toggle());

    
    
    expect(result.current.reading).toBe(false);
    expect(result.current.tokens).toEqual([]);

    
    act(() => result.current.toggle());
    expect(result.current.reading).toBe(true);
  });

  it('клик по ходу списка ставит его позицию, а чужой id ничего не ломает', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));
    act(() => result.current.toggle());

    
    act(() => result.current.onJump?.(historyStepId(2)));

    
    expect(result.current.nav?.ply).toBe(2);
    expect(result.current.fen).toBe(fenAfter(2));

    
    act(() => result.current.onJump?.('что-то-своё'));
    expect(result.current.nav?.ply).toBe(2);
    act(() => result.current.onJump?.('ply:99'));

    
    expect(result.current.nav?.ply).toBe(LINE.plies.length);
  });
});



describe('Линия курса: знакомство показывает список, доска живая', () => {
  it('список ходов виден, а доска принимает ходы', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING, { showList: true }));

    
    expect(result.current.listVisible).toBe(true);
    expect(result.current.tokens.length).toBeGreaterThan(0);
    expect(result.current.reading).toBe(false);
    expect(result.current.interactive).toBe(true);
    
    expect(result.current.nav).toBeNull();
    expect(result.current.onJump).toBeUndefined();
    
    expect(result.current.fen).toBe(TRAINING.fen);
  });

  it('без опции список скрыт — ходы спрашивают, а не показывают', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING));

    
    expect(result.current.listVisible).toBe(false);
    expect(result.current.tokens).toHaveLength(0);
    expect(result.current.interactive).toBe(true);
  });

  it('кнопка на знакомстве прячет и возвращает только список', () => {
    
    const { result } = renderHook(() => useLineView(LINE, TRAINING, { showList: true }));

    
    act(() => result.current.toggle());

    
    expect(result.current.listVisible).toBe(false);
    expect(result.current.reading).toBe(false);
    expect(result.current.interactive).toBe(true);

    
    act(() => result.current.toggle());

    
    expect(result.current.listVisible).toBe(true);
    expect(result.current.reading).toBe(false);
  });

  it('после прохода список закрыт, а кнопка открывает уже чтение', () => {
    
    const { result, rerender } = renderHook(
      ({ showList }: { showList: boolean }) => useLineView(LINE, TRAINING, { showList }),
      { initialProps: { showList: true } },
    );
    expect(result.current.listVisible).toBe(true);

    
    rerender({ showList: false });

    
    expect(result.current.listVisible).toBe(false);

    
    act(() => result.current.toggle());

    
    expect(result.current.reading).toBe(true);
    expect(result.current.interactive).toBe(false);
  });

  it('сброс тренажёра закрывает чтение', () => {
    
    const { result, rerender } = renderHook(
      ({ finished }: { finished: boolean }) => useLineView(LINE, { ...PASSED, finished }),
      { initialProps: { finished: true } },
    );
    expect(result.current.reading).toBe(true);

    
    rerender({ finished: false });

    
    expect(result.current.reading).toBe(false);
    expect(result.current.interactive).toBe(true);
  });
});
