import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HIGHLIGHT } from './constants';
import { useBoardInput } from './use-board-input';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PROMOTION_FEN = '7r/6P1/8/8/8/8/8/K6k w - - 0 1';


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

    
    
    expect(result.current.squareStyles.e4?.backgroundColor).toBe(HIGHLIGHT.selected);
    expect(result.current.squareStyles.d5?.backgroundColor).toBe(HIGHLIGHT.target);
    expect(result.current.squareStyles.e5?.backgroundImage).toContain('radial-gradient');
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
