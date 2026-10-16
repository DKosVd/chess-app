import { renderHook, act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { play } from '@/features/board/utils/chess-utils';
import type { SolutionNote, SolutionPrefix } from '@/features/board/utils/solution';
import type { MoveListToken } from '@/lib/move-tree';
import type { MoveRecord } from '@/features/session/utils/position-solver';
import { usePlayedHistory } from '@/features/session/hooks/use-played-history';


const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';



const MOVES: MoveRecord[] = [
  { san: 'e4', color: 'w', uci: 'e2e4' },
  { san: 'e5', color: 'b', uci: 'e7e5' },
];

const afterD4 = play(START_FEN, 'd2d4')!.fen;
const afterE4 = play(START_FEN, 'e2e4')!.fen;
const afterE5 = play(afterE4, 'e7e5')!.fen;

function history(liveFen = afterE5, moves = MOVES) {
  return renderHook(() => usePlayedHistory(START_FEN, liveFen, moves));
}

describe('Ветки линии в списке сыгранного', () => {
  it('ветка сыгранного хода едет в список, ветка несыгранного — нет', () => {
    
    const branch: MoveListToken[] = [
      { kind: 'open' },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'v:1', san: 'd4', ply: 1, depth: 1, fen: afterD4, uci: 'd2d4' },
      { kind: 'close' },
    ];
    const notes = new Map<string, SolutionNote>([
      ['e2e4', { variations: branch }],
      ['e7e5', { variations: branch }],
    ]);

    
    const { result } = renderHook(() =>
      usePlayedHistory(START_FEN, afterE4, [MOVES[0]!], undefined, notes),
    );

    
    expect(
      result.current.tokens.filter((token) => token.kind === 'move').map((token) => token.san),
    ).toEqual(['e4', 'd4']);
  });
});

describe('Клик по ходу ветки', () => {
  it('ход ветки показывает свою позицию, а перемотка возвращает к сыгранному', () => {
    
    const branch: MoveListToken[] = [
      { kind: 'open' },
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'v:1', san: 'd4', ply: 1, depth: 1, fen: afterD4, uci: 'd2d4' },
      { kind: 'close' },
    ];
    const notes = new Map<string, SolutionNote>([['e2e4', { variations: branch }]]);
    const { result } = renderHook(() =>
      usePlayedHistory(START_FEN, afterE4, [MOVES[0]!], undefined, notes),
    );

    
    act(() => result.current.jumpTo('v:1'));

    
    expect(result.current.fen).toBe(afterD4);
    expect(result.current.lastMove).toEqual({ from: 'd2', to: 'd4' });
    expect(result.current.viewing).toBe(true);
    expect(result.current.currentId).toBe('v:1');
    
    
    expect(result.current.ply).toBeUndefined();

    
    act(() => result.current.toEnd());

    
    expect(result.current.fen).toBe(afterE4);
    expect(result.current.viewing).toBe(false);
    expect(result.current.currentId).toBe('ply:1');
  });
});

describe('Комментарии линии в списке сыгранного', () => {
  it('текст хода и текст позиции до него едут в список по UCI', () => {
    
    const notes = new Map([
      ['e2e4', { comment: 'захват центра' }],
      ['e7e5', { beforeComment: 'симметрия' }],
    ]);

    
    const { result } = renderHook(() =>
      usePlayedHistory(START_FEN, afterE5, MOVES, undefined, notes),
    );
    const comments = result.current.tokens.filter((token) => token.kind === 'comment');

    
    expect(comments.map((note) => [note.nodeId, note.text, note.placement])).toEqual([
      ['ply:1', 'захват центра', 'after'],
      ['ply:2', 'симметрия', 'before'],
    ]);
  });

  it('история короче линии: текст остаётся у сыгранного хода, чужих заметок нет', () => {
    
    const notes = new Map([
      ['e2e4', { comment: 'захват центра' }],
      ['e7e5', { comment: 'симметрия' }],
    ]);

    
    const { result } = renderHook(() =>
      usePlayedHistory(START_FEN, afterE4, [MOVES[0]!], undefined, notes),
    );
    const comments = result.current.tokens.filter((token) => token.kind === 'comment');

    
    expect(comments.map((note) => note.text)).toEqual(['захват центра']);
  });
});

describe('Перемотка по сыгранному', () => {
  it('на живой позиции показывает решение: ход назад доступен, вперёд — нет', () => {
    const { result } = history();

    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE5);
    expect(result.current.currentId).toBe('ply:2');
    expect(result.current.canPrev).toBe(true);
    expect(result.current.canNext).toBe(false);
  });

  it('шаг назад показывает пройденную позицию, шаг вперёд возвращает к решению', () => {
    const { result } = history();

    act(() => result.current.toPrev());
    expect(result.current.viewing).toBe(true);
    expect(result.current.fen).toBe(afterE4);
    expect(result.current.currentId).toBe('ply:1');
    expect(result.current.canNext).toBe(true);

    act(() => result.current.toPrev());
    expect(result.current.fen).toBe(START_FEN);

    act(() => result.current.toNext());
    expect(result.current.fen).toBe(afterE4);

    
    act(() => result.current.toNext());
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE5);
  });

  it('клавиши молчат, когда перемотки нет вовсе (`keys = false`)', () => {
    
    const { result } = renderHook(() =>
      usePlayedHistory(START_FEN, afterE5, MOVES, undefined, undefined, undefined, false),
    );

    
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    });

    
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE5);
    expect(result.current.currentId).toBe('ply:2');
  });

  it('«в конец» и клик по последнему ходу возвращают к решению', () => {
    const { result } = history();

    act(() => result.current.jumpTo('ply:1'));
    expect(result.current.viewing).toBe(true);

    act(() => result.current.toEnd());
    expect(result.current.viewing).toBe(false);

    act(() => result.current.jumpTo('ply:2'));
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE5);
  });

  it('называет глубину показанного хода: без списка это единственное «где я»', () => {
    
    const { result } = history();

    
    
    expect(result.current.ply).toBe(2);

    act(() => result.current.toPrev());
    expect(result.current.ply).toBe(1);

    act(() => result.current.toStart());
    expect(result.current.ply).toBe(0);
  });

  it('префикс партии видно и можно прокликать: нумерация идёт от старта партии', () => {
    
    const afterD4 = play(START_FEN, 'd2d4')!.fen;
    const prefix: SolutionPrefix = {
      startFen: START_FEN,
      moves: [{ san: 'd4', color: 'w', uci: 'd2d4' }],
    };

    
    const { result } = renderHook(() => usePlayedHistory(afterD4, afterD4, [], prefix));

    
    expect(result.current.canPrev).toBe(true);
    expect(result.current.currentId).toBe('ply:1');
    expect(result.current.tokens.filter((token) => token.kind === 'move')).toHaveLength(1);

    act(() => result.current.toPrev());
    expect(result.current.viewing).toBe(true);
    expect(result.current.fen).toBe(START_FEN);

    
    act(() => result.current.toEnd());
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterD4);
  });

  it('без ходов список пуст, перемотки нет', () => {
    const { result } = history(START_FEN, []);

    expect(result.current.tokens).toEqual([]);
    expect(result.current.currentId).toBeNull();
    expect(result.current.canPrev).toBe(false);
    expect(result.current.canNext).toBe(false);
  });

  it('показанный номер за концом истории (ход откатился) не ломает позицию', () => {
    const { result } = history(afterE4, [MOVES[0]]);

    act(() => result.current.toStart());
    expect(result.current.fen).toBe(START_FEN);

    act(() => result.current.toNext());
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE4);
  });
});

describe('Список длиннее сыгранного: после закрытия задачи открыт весь PGN', () => {
  
  const LINE: MoveRecord[] = [
    ...MOVES,
    { san: 'Nf3', color: 'w', uci: 'g1f3' },
    { san: 'Nc6', color: 'b', uci: 'b8c6' },
  ];
  const afterNf3 = play(afterE5, 'g1f3')!.fen;

  function wholeLine(playedCount: number) {
    return renderHook(() =>
      usePlayedHistory(START_FEN, afterE5, LINE, undefined, undefined, playedCount),
    );
  }

  it('живая позиция остаётся серединой списка, а не концом линии', () => {
    
    const { result } = wholeLine(2);

    
    expect(result.current.tokens.filter((token) => token.kind === 'move')).toHaveLength(4);
    expect(result.current.ply).toBe(2);
    expect(result.current.currentId).toBe('ply:2');
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE5);
    
    expect(result.current.lastMove).toEqual({ from: 'e7', to: 'e5' });
  });

  it('шаг назад от живой позиции ведёт на ход назад, а не в конец линии', () => {
    
    const { result } = wholeLine(2);

    
    act(() => result.current.toPrev());

    
    expect(result.current.ply).toBe(1);
    expect(result.current.viewing).toBe(true);
    expect(result.current.currentId).toBe('ply:1');
  });

  it('клик по будущему ходу листает доску, «в конец» возвращает в игру', () => {
    
    const { result } = wholeLine(2);

    
    act(() => result.current.jumpTo('ply:3'));

    
    expect(result.current.viewing).toBe(true);
    expect(result.current.fen).toBe(afterNf3);

    
    act(() => result.current.toEnd());

    
    expect(result.current.viewing).toBe(false);
    expect(result.current.fen).toBe(afterE5);
    expect(result.current.ply).toBe(2);
  });

  it('клик по последнему ходу списка показывает его позицию, а не живу в игре', () => {
    
    const { result } = wholeLine(2);

    
    act(() => result.current.jumpTo('ply:4'));

    
    expect(result.current.viewing).toBe(true);
    expect(result.current.currentId).toBe('ply:4');
  });
});
