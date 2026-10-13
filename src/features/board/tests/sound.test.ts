import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { moveBetween } from '@/features/board/utils/chess-utils';
import { playBoardSound, primeBoardSounds, soundForMove } from '@/features/board/utils/sound';




function after(...moves: string[]): string {
  const chess = new Chess();
  for (const move of moves) chess.move(move);
  return chess.fen();
}

const START = after();
const AFTER_E4 = after('e4');
const AFTER_CAPTURE = after('e4', 'd5', 'exd5');

describe('Звук перехода позиции', () => {
  it('тихий ход звучит ходом', () => {
    
    const move = moveBetween(START, AFTER_E4);

    
    expect(move).not.toBeNull();
    expect(soundForMove(move)).toBe('move');
  });

  it('взятие звучит взятием', () => {
    
    const move = moveBetween(after('e4', 'd5'), AFTER_CAPTURE);

    
    expect(move?.captured).toBe('p');
    expect(soundForMove(move)).toBe('capture');
  });

  it('возврат (перемотка, откат) звучит ходом, а не взятием', () => {
    
    
    const move = moveBetween(AFTER_CAPTURE, after('e4', 'd5'));

    
    expect(move?.direction).toBe('back');
    expect(soundForMove(move)).toBe('move');
  });

  it('другая позиция — не ход: тишина', () => {
    
    expect(soundForMove(null)).toBeNull();
    expect(moveBetween(START, after('e4', 'e5', 'Nf3'))).toBeNull();
  });

  it('рокировка и превращение звучат ходом: фигур на доске не убыло', () => {
    
    const castle = moveBetween(
      'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1',
      'r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1',
    );
    const promotion = moveBetween(
      '8/1P6/3k4/8/8/8/8/4K3 w - - 0 1',
      '1Q6/8/3k4/8/8/8/8/4K3 b - - 0 1',
    );

    
    expect(soundForMove(castle)).toBe('move');
    expect(soundForMove(promotion)).toBe('move');
  });
});

describe('Воспроизведение без браузера', () => {
  it('медиа нет — молчание без падения и без прогрева', () => {
    
    
    expect(() => playBoardSound('move')).not.toThrow();
    expect(() => playBoardSound('capture')).not.toThrow();
    expect(primeBoardSounds()).toBe(false);
  });
});
