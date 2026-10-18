import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useBoardInput } from '@/features/board/hooks/use-board-input';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PROMOTION_FEN = '7r/6P1/8/8/8/8/8/K6k w - - 0 1';

const CASTLE_FEN = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';


function inputOf(
  fen: string = START,
  over: {
    onMove?: (from: string, to: string, promotion?: string) => boolean;
    targetsFor?: (from: string) => string[];
  } = {},
) {
  const onMove = vi.fn(over.onMove ?? (() => true));
  const view = renderHook(
    ({ fen: current }: { fen: string }) =>
      useBoardInput({ fen: current, onMove, targetsFor: over.targetsFor }),
    { initialProps: { fen } },
  );
  return { onMove, ...view };
}

describe('Доска: клик-ход', () => {
  it('своя фигура выделяется, у неё видны только легальные цели', () => {
    
    const { result } = inputOf();

    
    act(() => result.current.selectSquare('e2', 'wP'));

    
    expect(result.current.selectedFrom).toBe('e2');
    expect(result.current.targets.sort()).toEqual(['e3', 'e4']);
    expect(Object.keys(result.current.squareStyles).sort()).toEqual(['e2', 'e3', 'e4']);
  });

  it('ход на цель уходит политике, выделение снимается', () => {
    
    const { result, onMove } = inputOf();
    act(() => result.current.selectSquare('e2', 'wP'));

    
    act(() => result.current.selectSquare('e4', null));

    
    expect(onMove).toHaveBeenCalledWith('e2', 'e4', undefined);
    expect(result.current.selectedFrom).toBeNull();
  });

  it('отклонённый ход оставляет выделение (можно выбрать другую цель)', () => {
    
    const { result, onMove } = inputOf(START, { onMove: () => false });
    act(() => result.current.selectSquare('e2', 'wP'));

    
    act(() => result.current.selectSquare('e3', null));

    
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(result.current.selectedFrom).toBe('e2');
  });

  it('клик по другой фигуре переводит выбор, по пустой клетке — снимает', () => {
    
    const { result } = inputOf();
    act(() => result.current.selectSquare('e2', 'wP'));

    
    act(() => result.current.selectSquare('d2', 'wP'));
    expect(result.current.selectedFrom).toBe('d2');

    
    act(() => result.current.selectSquare('e4', null));
    expect(result.current.selectedFrom).toBeNull();

    
    act(() => result.current.selectSquare('d2', 'wP'));
    act(() => result.current.selectSquare('d2', 'wP'));
    expect(result.current.selectedFrom).toBeNull();
  });

  it('фигура без ходов не выделяется вовсе', () => {
    
    const { result } = inputOf();

    
    act(() => result.current.selectSquare('a1', 'wR'));

    
    expect(result.current.selectedFrom).toBeNull();
    expect(result.current.targets).toEqual([]);
  });

  it('чужие фигуры и политика целей: выбор только по своим', () => {
    
    const { result, onMove } = inputOf(START, {
      targetsFor: (from) => (from === 'e2' ? ['e4'] : []),
    });

    
    act(() => result.current.selectSquare('e7', 'bP'));

    
    expect(result.current.selectedFrom).toBeNull();

    
    act(() => result.current.selectSquare('e2', 'wP'));
    expect(result.current.targets).toEqual(['e4']);
    act(() => result.current.selectSquare('e3', null));

    
    expect(onMove).not.toHaveBeenCalled();
  });

  it('чужую фигуру нельзя даже бросить: политику не беспокоим', () => {
    
    const { result, onMove } = inputOf();

    
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('e7', 'e5', 'bP');
    });

    
    expect(accepted).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
    expect(result.current.selectedFrom).toBeNull();
  });

  it('вернул фигуру на свою же клетку — это не ход', () => {
    
    const { result, onMove } = inputOf();
    act(() => result.current.selectSquare('e2', 'wP'));

    
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('e2', 'e2', 'wP');
    });

    
    expect(accepted).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
  });

  it('нелегальный ход не считается ошибкой игрока', () => {
    
    const { result, onMove } = inputOf();

    
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('e2', 'e1', 'wP');
    });
    expect(accepted).toBe(false);

    
    act(() => {
      accepted = result.current.makeDrop('e2', 'e5', 'wP');
    });
    expect(accepted).toBe(false);

    
    expect(onMove).not.toHaveBeenCalled();
  });

  it('легальный, но неверный ход политику всё равно достигает', () => {
    
    const { result, onMove } = inputOf(START, {
      onMove: () => false,
      targetsFor: (from) => (from === 'e2' ? ['e4'] : []),
    });

    
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('d2', 'd4', 'wP');
    });

    
    expect(accepted).toBe(false);
    expect(onMove).toHaveBeenCalledWith('d2', 'd4', undefined);
  });

  it('clearSelection снимает выбор без хода (нужен режимам при пропуске)', () => {
    
    const { result, onMove } = inputOf();
    act(() => result.current.selectSquare('e2', 'wP'));

    
    act(() => result.current.clearSelection());

    
    expect(result.current.selectedFrom).toBeNull();
    expect(onMove).not.toHaveBeenCalled();
  });

  it('выбор и взятие закрашивают всю клетку, тихий ход — точкой', () => {
    
    const captureFen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    const { result } = inputOf(captureFen);

    
    act(() => result.current.selectSquare('e4', 'wP'));

    
    
    
    expect(result.current.squareStyles.e4?.backgroundColor).toBe('var(--board-active)');
    expect(result.current.squareStyles.d5?.backgroundColor).toBe('var(--board-active)');
    expect(result.current.squareStyles.e5?.backgroundImage).toContain('var(--board-dot)');
    expect(result.current.squareStyles.e5?.backgroundColor).toBeUndefined();
  });
});

describe('Доска: превращение пешки', () => {
  it('клик по последней горизонтали открывает выбор фигуры, а не ходит', () => {
    
    const { result, onMove } = inputOf(PROMOTION_FEN);
    act(() => result.current.selectSquare('g7', 'wP'));

    
    act(() => result.current.selectSquare('g8', null));

    
    expect(result.current.pendingPromotion).toMatchObject({ from: 'g7', to: 'g8' });
    expect(onMove).not.toHaveBeenCalled();
    expect(result.current.selectedFrom).toBe('g7');

    
    act(() => result.current.promote('q'));

    
    expect(onMove).toHaveBeenCalledWith('g7', 'g8', 'q');
    expect(result.current.pendingPromotion).toBeNull();
    expect(result.current.selectedFrom).toBeNull();
  });

  it('отмена оставляет выделение на пешке', () => {
    
    const { result, onMove } = inputOf(PROMOTION_FEN);
    act(() => result.current.selectSquare('g7', 'wP'));
    act(() => result.current.selectSquare('g8', null));

    
    act(() => result.current.cancelPromotion());

    
    expect(result.current.pendingPromotion).toBeNull();
    expect(result.current.selectedFrom).toBe('g7');
    expect(onMove).not.toHaveBeenCalled();
  });

  it('открытая панель превращения переживает перерисовку той же ссылкой', () => {
    
    const { result, rerender } = inputOf(PROMOTION_FEN);
    act(() => result.current.selectSquare('g7', 'wP'));
    act(() => result.current.selectSquare('g8', null));
    const waiting = result.current.pendingPromotion;
    const styles = result.current.squareStyles;

    
    rerender({ fen: PROMOTION_FEN });

    
    expect(result.current.pendingPromotion).toBe(waiting);
    expect(result.current.squareStyles).toBe(styles);
  });

  it('drag на последнюю горизонталь тоже просит выбор фигуры', () => {
    
    const { result, onMove } = inputOf(PROMOTION_FEN);

    
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('g7', 'g8', 'wP');
    });

    
    expect(accepted).toBe(false);
    expect(result.current.pendingPromotion).toMatchObject({ from: 'g7', to: 'g8' });
    expect(result.current.selectedFrom).toBe('g7');
    expect(onMove).not.toHaveBeenCalled();

    
    act(() => result.current.promote('r'));

    
    expect(onMove).toHaveBeenCalledWith('g7', 'g8', 'r');
  });

  it('drag без превращения уходит политике сразу, пустая цель игнорируется', () => {
    
    const { result, onMove } = inputOf();

    
    let accepted = false;
    act(() => {
      accepted = result.current.makeDrop('e2', 'e4', 'wP');
    });

    
    expect(accepted).toBe(true);
    expect(onMove).toHaveBeenCalledWith('e2', 'e4', undefined);

    
    onMove.mockClear();
    act(() => {
      accepted = result.current.makeDrop('e2', '', 'wP');
    });

    
    expect(accepted).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
  });

  it('подтверждение превращения без ожидающего хода ничего не делает', () => {
    
    const { result, onMove } = inputOf(PROMOTION_FEN);

    
    act(() => result.current.promote('q'));

    
    expect(onMove).not.toHaveBeenCalled();
    expect(result.current.pendingPromotion).toBeNull();
  });
});

describe('Доска: рокировка королём на ладью', () => {
  it('ладья — такая же цель, как клетка за ней', () => {
    
    const { result } = inputOf(CASTLE_FEN);

    
    act(() => result.current.selectSquare('e1', 'wK'));

    
    expect(result.current.targets).toContain('g1');
    expect(result.current.targets).toContain('h1');
    expect(result.current.targets).toContain('c1');
    expect(result.current.targets).toContain('a1');
    expect(result.current.squareStyles.h1?.backgroundColor).toBe('var(--board-active-soft)');
    expect(result.current.squareStyles.g1?.backgroundImage).toContain('radial-gradient');
  });

  it('бросок короля на ладью уходит политике стандартной записью', () => {
    
    const { result, onMove } = inputOf(CASTLE_FEN);

    
    let accepted = false;
    act(() => {
      accepted = result.current.makeDrop('e1', 'h1', 'wK');
    });

    
    expect(accepted).toBe(true);
    expect(onMove).toHaveBeenCalledWith('e1', 'g1', undefined);
  });

  it('клик по ладье после выбора короля тоже рокирует', () => {
    
    const { result, onMove } = inputOf(CASTLE_FEN);
    act(() => result.current.selectSquare('e1', 'wK'));

    
    act(() => result.current.selectSquare('a1', 'wR'));

    
    expect(onMove).toHaveBeenCalledWith('e1', 'c1', undefined);
    expect(result.current.selectedFrom).toBeNull();
  });

  it('где рокировки нет, ладья целью не становится и хода не будет', () => {
    
    const { result, onMove } = inputOf('r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1');

    
    act(() => result.current.selectSquare('e1', 'wK'));
    let accepted = true;
    act(() => {
      accepted = result.current.makeDrop('e1', 'h1', 'wK');
    });

    
    expect(result.current.targets).not.toContain('h1');
    expect(accepted).toBe(false);
    expect(onMove).not.toHaveBeenCalled();
  });

  it('политика сужает цели: ладья появляется только рядом с разрешённой рокировкой', () => {
    
    const { result } = inputOf(CASTLE_FEN, {
      targetsFor: (from) => (from === 'e1' ? ['c1', 'd1'] : []),
    });

    
    act(() => result.current.selectSquare('e1', 'wK'));

    
    
    expect(result.current.targets).toEqual(['c1', 'd1', 'a1']);
    expect(result.current.targets).not.toContain('h1');
  });

  it('ладья, стоящая на e1, доезжает до края, а не «рокирует» на g1', () => {
    
    
    
    const rookOnE1 = '4k3/8/8/8/8/8/8/1K2R3 w - - 0 1';
    const { result, onMove } = inputOf(rookOnE1);

    
    let accepted = false;
    act(() => {
      accepted = result.current.makeDrop('e1', 'h1', 'wR');
    });

    
    expect(accepted).toBe(true);
    expect(onMove).toHaveBeenCalledWith('e1', 'h1', undefined);

    
    onMove.mockClear();
    act(() => result.current.selectSquare('e1', 'wR'));

    
    expect(result.current.targets).toContain('h1');
    expect(result.current.squareStyles.h1?.backgroundImage).toContain('var(--board-dot)');

    
    act(() => result.current.selectSquare('h1', null));

    
    expect(onMove).toHaveBeenCalledWith('e1', 'h1', undefined);
  });
});
