import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  EMPTY_SETUP,
  START_SETUP,
  fenOfSetup,
  withCastling,
  withEnPassant,
} from '@/lib/board-setup';
import { HAND_TOOL, TRASH_TOOL, type EditorTool } from '@/features/editor/constants';
import { useBoardSetup } from '@/features/editor/hooks/use-board-setup';

const KNIGHT: EditorTool = { kind: 'piece', piece: 'N' };


describe('Расстановка: правки', () => {
  it('начинается с переданной позиции и ничего не отменяет', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    expect(result.current.fen).toBe(fenOfSetup(START_SETUP));
    expect(result.current.tool).toEqual(HAND_TOOL);
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('фигура из палитры ставится кликом по клетке', () => {
    
    const { result } = renderHook(() => useBoardSetup(EMPTY_SETUP));

    
    act(() => {
      result.current.pickTool(KNIGHT);
    });
    act(() => {
      result.current.clickSquare('e4');
    });

    
    expect(result.current.setup.pieces.e4).toBe('N');
    expect(result.current.canUndo).toBe(true);
  });

  it('рука ничего не ставит: это состояние покоя, а не «пустая кисть»', () => {
    
    const { result } = renderHook(() => useBoardSetup(EMPTY_SETUP));

    
    act(() => {
      result.current.clickSquare('e4');
    });
    act(() => {
      result.current.clickSquare('ерунда');
    });

    
    expect(result.current.setup.pieces.e4).toBeUndefined();
    expect(result.current.canUndo).toBe(false);
  });

  it('повторный выбор того же инструмента снимает его', () => {
    
    const { result } = renderHook(() => useBoardSetup(EMPTY_SETUP));

    
    act(() => {
      result.current.pickTool(KNIGHT);
    });
    act(() => {
      result.current.pickTool(KNIGHT);
    });

    
    expect(result.current.tool).toEqual(HAND_TOOL);
    act(() => {
      result.current.clickSquare('e4');
    });
    expect(result.current.setup.pieces.e4).toBeUndefined();
  });

  it('корзина убирает фигуру кликом', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.pickTool(TRASH_TOOL);
    });
    act(() => {
      result.current.clickSquare('e2');
    });

    
    expect(result.current.setup.pieces.e2).toBeUndefined();
    expect(result.current.setup.pieces.e7).toBe('p');
  });

  it('правый клик убирает фигуру при любом инструменте', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.pickTool(KNIGHT);
    });
    act(() => {
      result.current.removePiece('e2');
    });

    
    expect(result.current.setup.pieces.e2).toBeUndefined();
  });

  it('перенос переносит фигуру на пустую клетку и заменяет фигуру на цели', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.movePiece('e1', 'e4');
    });
    act(() => {
      result.current.movePiece('a1', 'e4');
    });

    
    expect(result.current.setup.pieces.e4).toBe('R');
    expect(result.current.setup.pieces.e1).toBeUndefined();
    expect(result.current.setup.pieces.a1).toBeUndefined();
  });

  it('перенос с пустой клетки, на ту же клетку и с мусором ничего не меняет', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.movePiece('e4', 'e5');
    });
    act(() => {
      result.current.movePiece('e2', 'e2');
    });
    act(() => {
      result.current.movePiece('ерунда', 'e5');
    });

    
    expect(result.current.canUndo).toBe(false);
    expect(result.current.setup.pieces.e5).toBeUndefined();
  });
});

describe('Расстановка: история', () => {
  it('«Отменить» и «Повторить» ходят по правкам', () => {
    
    const { result } = renderHook(() => useBoardSetup(EMPTY_SETUP));
    act(() => {
      result.current.pickTool(KNIGHT);
    });
    act(() => {
      result.current.clickSquare('e4');
    });
    act(() => {
      result.current.clickSquare('d5');
    });

    
    act(() => {
      result.current.undo();
    });

    
    expect(result.current.setup.pieces.d5).toBeUndefined();
    expect(result.current.setup.pieces.e4).toBe('N');

    
    act(() => {
      result.current.redo();
    });

    
    expect(result.current.setup.pieces.d5).toBe('N');
    expect(result.current.canRedo).toBe(false);
  });

  it('«Очистить доску» становится шагом и отменяется', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.loadSetup(EMPTY_SETUP);
    });

    
    expect(Object.keys(result.current.setup.pieces)).toHaveLength(0);
    expect(result.current.canUndo).toBe(true);

    
    act(() => {
      result.current.undo();
    });

    
    expect(Object.keys(result.current.setup.pieces)).toHaveLength(32);
  });
});

describe('Расстановка: инструменты позиции', () => {
  it('смена стороны хода снимает взятие на проходе', () => {
    
    const { result } = renderHook(() => useBoardSetup(withEnPassant(START_SETUP, 'e3')));

    
    act(() => {
      result.current.setTurn('b');
    });

    
    expect(result.current.setup.turn).toBe('b');
    expect(result.current.setup.enPassant).toBeNull();
  });

  it('право рокировки включается и выключается', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.toggleCastling('K');
    });
    expect(result.current.setup.castling.K).toBe(false);

    
    act(() => {
      result.current.toggleCastling('K');
    });
    expect(result.current.setup.castling.K).toBe(true);
  });

  it('правка фигур снимает право, которого позиция больше не подтверждает', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.removePiece('h1');
    });

    
    expect(result.current.setup.castling.K).toBe(false);
    expect(result.current.setup.castling.Q).toBe(true);

    
    act(() => {
      result.current.movePiece('e1', 'e2');
    });

    
    expect(result.current.setup.castling.Q).toBe(false);
    expect(result.current.setup.castling.k).toBe(true);
  });

  it('право снимается и когда чужую фигуру ставят на место ладьи', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.placePiece('h1', 'N');
    });

    
    expect(result.current.setup.castling).toEqual({ K: false, Q: true, k: true, q: true });
  });

  it('право, выставленное руками, ждёт свою фигуру: порядок «король, потом ладья» цел', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));
    act(() => {
      result.current.removePiece('h1');
    });
    act(() => {
      result.current.toggleCastling('K');
    });

    
    expect(result.current.setup.castling.K).toBe(true);

    
    act(() => {
      result.current.placePiece('h1', 'R');
    });

    
    expect(result.current.setup.castling.K).toBe(true);
  });

  it('ссылка читается как есть: права из адреса не переписываются', () => {
    
    const fromLink = withCastling(EMPTY_SETUP, 'K', true);
    const { result } = renderHook(() => useBoardSetup(fromLink));

    
    
    expect(result.current.setup.castling.K).toBe(true);
    expect(result.current.fen).toBe('8/8/8/8/8/8/8/8 w K - 0 1');
  });

  it('взятие на проходе выставляется и снимается', () => {
    
    const { result } = renderHook(() => useBoardSetup(START_SETUP));

    
    act(() => {
      result.current.setEnPassant('e3');
    });
    expect(result.current.setup.enPassant).toBe('e3');

    
    act(() => {
      result.current.setEnPassant(null);
    });

    
    expect(result.current.setup.enPassant).toBeNull();
  });

  it('перенос из палитры ставит фигуру мимо инструмента и не тогглит выбор', () => {
    
    const { result } = renderHook(() => useBoardSetup(EMPTY_SETUP));

    
    act(() => {
      result.current.placePiece('e4', 'Q');
    });
    act(() => {
      result.current.selectTool({ kind: 'piece', piece: 'Q' });
    });
    act(() => {
      result.current.placePiece('d5', 'Q');
    });
    act(() => {
      result.current.selectTool({ kind: 'piece', piece: 'Q' });
    });

    
    expect(result.current.setup.pieces.e4).toBe('Q');
    expect(result.current.setup.pieces.d5).toBe('Q');
    expect(result.current.tool).toEqual({ kind: 'piece', piece: 'Q' });
  });
});
