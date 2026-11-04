import { act, renderHook } from '@testing-library/react';
import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import { solutionFromUci, type SolutionLine } from '@/features/board/utils/solution';
import { BOARD_ANIMATION_MS, HINT, MOVE_MARK_MS } from '@/features/board/constants';
import { usePositionSolver, type SolverPolicy } from '@/features/session/utils/position-solver';



const START_FEN = DEFAULT_POSITION;


const TWO_STEP: SolutionLine = {
  fen: START_FEN,
  tree: {
    rootChildren: [
      {
        id: 'n1',
        uciMove: 'e2e4',
        san: 'e4',
        acceptedAlternatives: ['d2d4'],
        replyUci: 'e7e5',
        children: [{ id: 'n2', uciMove: 'g1f3', san: 'Nf3', children: [] }],
      },
    ],
  },
};


const NEXT_LINE: SolutionLine = {
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  tree: { rootChildren: [] },
};


function solverOf(line: SolutionLine = TWO_STEP, policy?: SolverPolicy) {
  const onFinish = vi.fn();
  const view = renderHook(() => usePositionSolver(line, onFinish, policy));
  return { onFinish, ...view };
}

describe('Сессия: решение по дереву', () => {
  it('неверный ход играется на доске, а потом доска откатывается назад', () => {
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('e2', 'e3');
    });

    
    expect(result.current.feedback).toBe('wrong');
    expect(result.current.fen).not.toBe(START_FEN);
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e3']);
    
    expect(result.current.lastMoveMark).toEqual({ square: 'e3', verdict: 'wrong' });

    
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    
    
    expect(result.current.fen).toBe(START_FEN);
    expect(result.current.moveHistory).toHaveLength(0);
    expect(result.current.feedback).toBe('wrong');
    
    
    expect(result.current.lastMoveMark).toBeNull();
    vi.useRealTimers();
  });

  it('альтернатива из дерева — верный ход, соперник отвечает сам', () => {
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });

    
    expect(result.current.feedback).toBe('idle');
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['d4', 'e5']);
    vi.useRealTimers();
  });

  it('политика задач дня: альтернатива — «неплохой ход, но есть лучше», а не решение', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf(TWO_STEP, { warnAlternatives: true });

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });

    
    expect(result.current.feedback).toBe('alternative');
    expect(onFinish).not.toHaveBeenCalled();

    
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.fen).toBe(START_FEN);
    expect(result.current.moveHistory).toHaveLength(0);
    vi.useRealTimers();
  });

  it('политика задач дня: подсказка «фигура» показывает только основную линию', () => {
    
    const { result } = solverOf(TWO_STEP, { warnAlternatives: true });

    
    act(() => {
      result.current.hintPiece();
    });

    
    
    
    expect(result.current.pieceHint).toEqual(['e2']);
  });

  it('ответ соперника приходит после хода игрока, а не тем же кадром', () => {
    
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e4']);

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });

    
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e4', 'e5']);
    vi.useRealTimers();
  });

  it('неверный ход попадает в попытку, а решение продолжается после отката', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.makeDrop('e2', 'e3', 'wP');
    });
    expect(result.current.feedback).toBe('wrong');
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.fen).toBe(START_FEN);
    expect(result.current.moveHistory).toHaveLength(0);

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_AFTER_ERROR',
      hadError: true,
      wrongMoves: ['e2e3'],
      attemptCount: 3,
      pathNodeIds: ['n1', 'n2'],
      hintPieceUsed: false,
      hintMoveUsed: false,
    });
    vi.useRealTimers();
  });

  it('подсказка берётся один раз и помечает итог', () => {
    
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.hintPiece();
    });
    const firstHint = result.current.pieceHint;
    act(() => {
      result.current.hintPiece();
    });

    
    expect(firstHint).toEqual(['d2', 'e2']);
    expect(result.current.pieceHint).toEqual(['d2', 'e2']);

    
    
    expect(result.current.squareStyles['e2']?.backgroundColor).toBe(HINT.piece);
    expect(result.current.squareStyles['e2']?.boxShadow).toBeUndefined();

    
    vi.useFakeTimers();
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });
    vi.useRealTimers();

    
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_WITH_HELP',
      hintPieceUsed: true,
      hintMoveUsed: false,
      attemptCount: 2,
      hadError: false,
    });
  });

  it('подсказка «фигура» показывает все фигуры с верным ходом — заливкой клетки', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.hintPiece();
    });

    
    expect(result.current.pieceHint).toEqual(['d2', 'e2']);

    
    
    expect(result.current.squareStyles.d2?.backgroundColor).toBe(HINT.piece);
    expect(result.current.squareStyles.e2?.backgroundColor).toBe(HINT.piece);
    expect(result.current.squareStyles.e2?.boxShadow).toBeUndefined();
  });

  it('«показать ход» заливает клетки хода: откуда и куда', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.hintMove();
    });

    
    expect(result.current.squareStyles.e2?.backgroundColor).toBe(HINT.moveFrom);
    expect(result.current.squareStyles.e4?.backgroundColor).toBe(HINT.moveTo);
  });

  it('после хода подсказки сбрасываются — и их можно спросить снова', () => {
    
    const { result, onFinish } = solverOf();
    act(() => {
      result.current.hintPiece();
    });
    act(() => {
      result.current.hintMove();
    });
    expect(result.current.pieceHint).toEqual(['d2', 'e2']);
    expect(result.current.moveHint).toBe('e2e4');

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(result.current.pieceHint).toEqual([]);
    expect(result.current.moveHint).toBeNull();

    
    act(() => {
      result.current.hintPiece();
    });

    
    expect(result.current.pieceHint).toEqual(['g1']);
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('подсказка словами помечает итог, но клеток не красит', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.hintWords();
    });

    
    expect(result.current.hintUsed).toBe(true);
    expect(result.current.wordsShown).toBe(true);
    expect(result.current.pieceHint).toEqual([]);
    expect(result.current.moveHint).toBeNull();
  });

  it('после завершения подсказка словами не берётся', () => {
    
    const { result } = solverOf();
    act(() => {
      result.current.skip();
    });

    
    act(() => {
      result.current.hintWords();
    });

    
    expect(result.current.wordsShown).toBe(false);
    expect(result.current.hintUsed).toBe(false);
  });

  it('пропуск завершает позицию ровно один раз', () => {
    
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.skip();
    });
    act(() => {
      result.current.skip();
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SKIPPED',
      attemptCount: 0,
      pathNodeIds: [],
    });
  });

  it('после завершения ходы больше не принимаются', () => {
    
    const { result } = solverOf();

    
    act(() => {
      result.current.skip();
    });

    
    expect(result.current.makeMove('e2', 'e4')).toBe(false);
    expect(result.current.fen).toBe(START_FEN);
  });
});


describe('Задачи дня: альтернатива — не решение', () => {
  it('ход в альтернативу показывается оранжевым и откатывается назад', () => {
    
    vi.useFakeTimers();
    const { result } = solverOf(TWO_STEP, { warnAlternatives: true });

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });

    
    expect(result.current.feedback).toBe('alternative');
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['d4']);

    
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    expect(result.current.fen).toBe(START_FEN);
    expect(result.current.moveHistory).toHaveLength(0);
    expect(result.current.feedback).toBe('idle');
    vi.useRealTimers();
  });

  it('альтернатива не считается ошибкой: попытка остаётся чистым решением', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf(TWO_STEP, { warnAlternatives: true });

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED',
      hadError: false,
      wrongMoves: [],
      pathNodeIds: ['n1', 'n2'],
    });
    vi.useRealTimers();
  });

  it('промах после альтернативы всё равно ошибка', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf(TWO_STEP, { warnAlternatives: true });

    
    act(() => {
      result.current.makeMove('d2', 'd4');
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      result.current.makeMove('e2', 'e3');
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });

    
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_AFTER_ERROR',
      hadError: true,
      wrongMoves: ['e2e3'],
    });
    vi.useRealTimers();
  });

  it('подсказка «фигура» ведёт только в основную линию', () => {
    
    const { result } = solverOf(TWO_STEP, { warnAlternatives: true });

    
    act(() => {
      result.current.hintPiece();
    });

    
    expect(result.current.pieceHint).toEqual(['e2']);
  });
});


describe('Пазлы: другой мат в конце линии', () => {
  
  const TWO_MATES_FEN = '6k1/5ppp/8/8/8/8/1R6/R5K1 b - - 0 1';
  
  const OTHER_MATE_FROM = 'b2';
  const OTHER_MATE_TO = 'b8';

  
  function twoMatesLine(): SolutionLine {
    const line = solutionFromUci(TWO_MATES_FEN, 'g8h8 a1a8');
    if (!line) throw new Error('Линия дампа не собралась');
    return line;
  }

  it('мат вне линии закрывает задачу победой, когда режим так судит', () => {
    
    const { result, onFinish } = solverOf(twoMatesLine(), { mateWins: true });

    
    act(() => {
      result.current.makeMove(OTHER_MATE_FROM, OTHER_MATE_TO);
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED',
      hadError: false,
      wrongMoves: [],
      pathNodeIds: [],
      hintPieceUsed: false,
      hintMoveUsed: false,
    });
    expect(result.current.feedback).toBe('idle');
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['Rb8#']);
  });

  it('мат после ошибки приходит как «решено после ошибки», а не как чистое решение', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf(twoMatesLine(), { mateWins: true });
    act(() => {
      result.current.makeMove('b2', 'b3');
    });
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    
    act(() => {
      result.current.makeMove(OTHER_MATE_FROM, OTHER_MATE_TO);
    });
    vi.useRealTimers();

    
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_AFTER_ERROR',
      hadError: true,
      wrongMoves: ['b2b3'],
      attemptCount: 2,
    });
  });

  it('мат с подсказкой помечает итог как «с помощью»', () => {
    
    const { result, onFinish } = solverOf(twoMatesLine(), { mateWins: true });
    act(() => {
      result.current.hintPiece();
    });

    
    act(() => {
      result.current.makeMove(OTHER_MATE_FROM, OTHER_MATE_TO);
    });

    
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED_WITH_HELP',
      hintPieceUsed: true,
      hadError: false,
    });
  });

  it('без политики тот же мат — ошибка и откат: судейство сессии не размягчилось', () => {
    
    vi.useFakeTimers();
    const line = twoMatesLine();
    const { result, onFinish } = solverOf(line);

    
    act(() => {
      result.current.makeMove(OTHER_MATE_FROM, OTHER_MATE_TO);
    });

    
    expect(result.current.feedback).toBe('wrong');
    expect(onFinish).not.toHaveBeenCalled();

    
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    vi.useRealTimers();

    
    expect(result.current.fen).toBe(line.fen);
    expect(result.current.moveHistory).toHaveLength(0);
  });
});


describe('Задачи дня: предел решения', () => {
  it('после нужного числа верных ходов задача закрыта, а доска продолжает играть', () => {
    
    vi.useFakeTimers();
    const line: SolutionLine = { ...TWO_STEP, movesToSolve: 1 };
    const { result, onFinish } = solverOf(line);

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({
      result: 'SOLVED',
      pathNodeIds: ['n1'],
    });

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });

    
    
    expect(result.current.moveHistory.map((move) => move.san)).toEqual(['e4', 'e5', 'Nf3']);
    expect(result.current.feedback).toBe('idle');
    expect(onFinish).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('без предела решение закрывается только в конце линии', () => {
    
    vi.useFakeTimers();
    const { result, onFinish } = solverOf();

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(onFinish).not.toHaveBeenCalled();

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });
    vi.useRealTimers();

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ result: 'SOLVED' });
  });

  it('ноль в пределе — это «предела нет»: линию решаем целиком', () => {
    
    
    vi.useFakeTimers();
    const line: SolutionLine = { ...TWO_STEP, movesToSolve: 0 };
    const { result, onFinish } = solverOf(line);

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(onFinish).not.toHaveBeenCalled();

    
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('g1', 'f3');
    });
    vi.useRealTimers();

    
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ result: 'SOLVED' });
  });

  it('ошибка после закрытия задачи не портит отправленный итог', () => {
    
    vi.useFakeTimers();
    const line: SolutionLine = { ...TWO_STEP, movesToSolve: 1 };
    const { result, onFinish } = solverOf(line);

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    act(() => {
      vi.advanceTimersByTime(BOARD_ANIMATION_MS);
    });
    act(() => {
      result.current.makeMove('h2', 'h4');
    });

    
    expect(result.current.feedback).toBe('wrong');
    expect(onFinish).toHaveBeenCalledTimes(1);
    expect(onFinish.mock.calls[0]?.[0]).toMatchObject({ result: 'SOLVED', hadError: false });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    vi.useRealTimers();
  });

  it('новая линия сбрасывает значок вердикта прошлой задачи', () => {
    
    const onFinish = vi.fn();
    const { result, rerender } = renderHook(
      ({ line }: { line: SolutionLine }) => usePositionSolver(line, onFinish),
      { initialProps: { line: TWO_STEP } },
    );
    act(() => {
      result.current.makeMove('e2', 'e4');
    });
    expect(result.current.lastMoveMark).toEqual({ square: 'e4', verdict: 'correct' });

    
    rerender({ line: NEXT_LINE });

    
    
    expect(result.current.lastMoveMark).toBeNull();
    expect(result.current.feedback).toBe('idle');
    expect(result.current.hintUsed).toBe(false);
    expect(result.current.fen).toBe(NEXT_LINE.fen);
  });

  it('значок вердикта гаснет сам, когда своё дело сделал', () => {
    
    vi.useFakeTimers();
    const { result } = solverOf();

    
    act(() => {
      result.current.makeMove('e2', 'e4');
    });

    
    expect(result.current.lastMoveMark).toEqual({ square: 'e4', verdict: 'correct' });

    
    act(() => {
      vi.advanceTimersByTime(MOVE_MARK_MS);
    });

    
    expect(result.current.lastMoveMark).toBeNull();
    vi.useRealTimers();
  });
});
