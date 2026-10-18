import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import {
  castlingDestination,
  castlingRookOf,
  isMateMove,
  kingInCheckSquare,
  legalMoveKinds,
  legalTargets,
  moveBetween,
  needsPromotion,
  normalizeFen,
  oppositeOrientation,
  orientationForSide,
  parseUci,
  play,
  playOn,
  promotionFor,
  sanToUci,
  turnOf,
  sideOf,
  uciToSan,
} from '@/features/board/utils/chess-utils';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PROMOTION_FEN = '8/6P1/8/8/8/8/8/k6K w - - 0 1';

const MATE_FEN = '7k/6Q1/6K1/8/8/8/8/8 b - - 1 1';

const CAN_CASTLE = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';

const BLACK_TO_MOVE = 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1';

describe('Доска: разбор ходов', () => {
  it('UCI разбирается на клетки и превращение', () => {
    expect(parseUci('e2e4')).toEqual({ from: 'e2', to: 'e4', promotion: undefined });
    expect(parseUci('e7e8q')).toEqual({ from: 'e7', to: 'e8', promotion: 'q' });
    
    expect(parseUci('zz')).toEqual({ from: 'zz', to: '', promotion: undefined });
  });

  it('сторона хода берётся из FEN, мусор читается как белые', () => {
    expect(turnOf(START)).toBe('w');
    expect(turnOf('8/8/8/8/8/8/8/K6k b - - 0 1')).toBe('b');
    expect(turnOf('мусор')).toBe('w');
  });

  it('сторона из строки контракта: «b» — чёрные, всё остальное — белые', () => {
    expect(sideOf('b')).toBe('b');
    expect(sideOf('w')).toBe('w');
    expect(sideOf('мусор')).toBe('w');
  });
});

describe('Доска: применение хода', () => {
  it('ход применяется и отдаёт SAN с новым FEN', () => {
    const played = play(START, 'e2e4');
    expect(played?.san).toBe('e4');
    expect(played?.fen).toContain(' b ');
    
    expect(turnOf(played?.fen ?? '')).toBe('b');
  });

  it('нелегальный ход не применяется вовсе', () => {
    expect(play(START, 'e2e5')).toBeNull();
    expect(play('мусор', 'e2e4')).toBeNull();
  });

  it('playOn работает с живой игрой и отдаёт null на нелегальном ходе', () => {
    
    const game = new Chess(START);

    
    const move = playOn(game, 'e2e4');
    expect(move?.san).toBe('e4');
    expect(game.history()).toEqual(['e4']);

    
    expect(playOn(game, 'e2e5')).toBeNull();
    expect(game.history()).toEqual(['e4']);
  });

  it('SAN хода и обратный перевод SAN → UCI', () => {
    expect(uciToSan(START, 'g1f3')).toBe('Nf3');
    expect(uciToSan(START, 'e2e5')).toBeNull();

    expect(sanToUci(START, 'Nf3')).toBe('g1f3');
    expect(sanToUci(PROMOTION_FEN, 'g8=Q+')).toBe('g7g8q');
    expect(sanToUci(START, 'Qh5')).toBeNull();
  });

  it('мат узнаётся по SAN: мат — да, шах и тихий ход — нет', () => {
    
    expect(isMateMove('7k/8/5K2/6Q1/8/8/8/8 w - - 0 1', 'g5g7')).toBe(true);
    
    expect(isMateMove(START, 'e2e4')).toBe(false);
    
    expect(isMateMove(PROMOTION_FEN, 'a1a8')).toBe(false);
  });
});

describe('Доска: FEN и цели', () => {
  it('FEN нормализуется, а мусор отвергается', () => {
    
    expect(normalizeFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')).toBe(START);
    expect(normalizeFen('не fen')).toBeNull();
    expect(normalizeFen('')).toBeNull();
  });

  it('цели фигуры — только легальные, с типом хода', () => {
    
    expect(legalTargets(START, 'a1')).toEqual([]);
    
    expect(legalTargets(START, 'e2').sort()).toEqual(['e3', 'e4']);
    
    expect(legalTargets(START, 'zz')).toEqual([]);

    
    const after = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    const kinds = legalMoveKinds(after, 'd1');
    expect(kinds.e2).toBe('move');
    expect(kinds.h5).toBe('move');
  });

  it('превращение распознаётся до применения хода', () => {
    expect(needsPromotion(PROMOTION_FEN, 'g7', 'g8')).toBe(true);
    expect(needsPromotion(PROMOTION_FEN, 'g7', 'g8') ? 'q' : null).toBe('q');
    expect(needsPromotion(START, 'e2', 'e4')).toBe(false);
    
    expect(needsPromotion(PROMOTION_FEN, 'a1', 'a2')).toBe(false);
  });

  it('promotionFor отдаёт фигуру для уже сыгранного хода', () => {
    const played = playOn(new Chess(PROMOTION_FEN), 'g7g8q');
    expect(played?.san).toContain('=Q');
    
    expect(promotionFor(START, 'e2', 'e4')).toBeUndefined();
    expect(promotionFor(PROMOTION_FEN, 'g7', 'g8')).toBe('q');
  });

  it('мусорный FEN не роняет доску: пустые ответы вместо исключений', () => {
    
    const broken = 'совсем не fen';

    
    expect(legalTargets(broken, 'e2')).toEqual([]);
    expect(legalMoveKinds(broken, 'e2')).toEqual({});
    expect(needsPromotion(broken, 'e2', 'e4')).toBe(false);
    expect(play(broken, 'e2e4')).toBeNull();
    expect(uciToSan(broken, 'e2e4')).toBeNull();
    expect(promotionFor(broken, 'e2', 'e4')).toBeUndefined();
    expect(sanToUci(broken, 'Nf3')).toBeNull();
    
    expect(playOn(new Chess(START), 'zzzz')).toBeNull();
  });

  it('превращение видно и у чёрных, и у пешки со взятием', () => {
    
    const blackPromotion = '8/8/8/8/8/8/1p6/K6k b - - 0 1';
    const capturePromotion = '7r/6P1/8/8/8/8/8/K6k w - - 0 1';

    
    expect(promotionFor(blackPromotion, 'b2', 'b1')).toBe('q');
    expect(sanToUci(blackPromotion, 'b1=Q')).toBe('b2b1q');

    
    expect(legalMoveKinds(capturePromotion, 'g7')).toEqual({
      g8: 'move',
      h8: 'capture',
    });
  });

  it('шах виден по клетке короля', () => {
    
    expect(kingInCheckSquare('7k/8/8/8/8/8/4r3/4K3 w - - 0 1')).toBe('e1');
    
    expect(kingInCheckSquare(MATE_FEN)).toBe('h8');
    
    expect(kingInCheckSquare(START)).toBeNull();
    
    expect(kingInCheckSquare('мусор')).toBeNull();
  });
});

describe('Доска: рокировка в двух записях', () => {
  it('стандартная запись знает свою ладью, остальное — нет', () => {
    expect(castlingRookOf(CAN_CASTLE, 'e1', 'g1')).toBe('h1');
    expect(castlingRookOf(CAN_CASTLE, 'e1', 'c1')).toBe('a1');
    expect(castlingRookOf(BLACK_TO_MOVE, 'e8', 'g8')).toBe('h8');
    expect(castlingRookOf(BLACK_TO_MOVE, 'e8', 'c8')).toBe('a8');
    
    expect(castlingRookOf(CAN_CASTLE, 'e1', 'e2')).toBeNull();
    expect(castlingRookOf(CAN_CASTLE, 'g1', 'h1')).toBeNull();
  });

  it('бросок короля на ладью — рокировка, когда она возможна по правилам', () => {
    
    expect(castlingDestination(CAN_CASTLE, 'e1', 'h1')).toBe('g1');
    expect(castlingDestination(CAN_CASTLE, 'e1', 'a1')).toBe('c1');
    
    expect(castlingDestination(BLACK_TO_MOVE, 'e8', 'h8')).toBe('g8');
  });

  it('рокировка не бывает за сторону, которая не ходит', () => {
    
    expect(castlingDestination(CAN_CASTLE, 'e8', 'h8')).toBeNull();
  });

  it('без права и с забитым путём перевода нет — это промах, а не ход', () => {
    
    expect(castlingDestination('r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1', 'e1', 'h1')).toBeNull();
    
    expect(castlingDestination('r3k2r/8/8/8/8/8/8/RN2K1NR w KQkq - 0 1', 'e1', 'h1')).toBeNull();
    
    expect(castlingDestination(CAN_CASTLE, 'a2', 'h1')).toBeNull();
    
    expect(castlingDestination('мусор', 'e1', 'h1')).toBeNull();
    
    expect(castlingDestination(CAN_CASTLE, 'con', 'structor')).toBeNull();
    expect(castlingRookOf(CAN_CASTLE, 'con', 'structor')).toBeNull();
  });

  it('ладья на месте короля идёт на край, а не «рокирует»', () => {
    
    
    
    
    const rookOnE1 = '4k3/8/8/8/8/8/8/1K2R3 w - - 0 1';

    
    
    expect(castlingDestination(rookOnE1, 'e1', 'h1')).toBeNull();
    expect(castlingRookOf(rookOnE1, 'e1', 'g1')).toBeNull();
    expect(legalTargets(rookOnE1, 'e1')).toContain('h1');

    
    const rookOnE1KingF1 = '4k3/8/8/8/8/8/8/4RK2 w - - 0 1';
    expect(castlingDestination(rookOnE1KingF1, 'e1', 'a1')).toBeNull();
    expect(castlingRookOf(rookOnE1KingF1, 'e1', 'c1')).toBeNull();
    expect(legalTargets(rookOnE1KingF1, 'e1')).toContain('a1');

    
    const blackRookOnE8 = '4r3/8/8/8/8/8/8/1K5k b - - 0 1';
    expect(castlingDestination(blackRookOnE8, 'e8', 'h8')).toBeNull();
    expect(legalTargets(blackRookOnE8, 'e8')).toContain('h8');
  });
});

describe('Доска: ориентация', () => {
  it('сторона задачи внизу, локальный переворот — наоборот', () => {
    
    expect(orientationForSide('w', false)).toBe('white');
    expect(orientationForSide('b', false)).toBe('black');

    
    expect(orientationForSide('w', true)).toBe('black');
    expect(orientationForSide('b', true)).toBe('white');
  });

  it('переворот — это всегда противоположная сторона', () => {
    
    expect(oppositeOrientation('white')).toBe('black');
    expect(oppositeOrientation('black')).toBe('white');
  });
});

describe('Доска: переход между позициями (для анимаций)', () => {
  it('тихий ход, взятие, рокировка и превращение разбираются как ход', () => {
    
    const afterE4 = play(START, 'e2e4')!.fen;
    const captureFen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    const afterCapture = play(captureFen, 'e4d5')!.fen;
    const castleFen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    const afterCastle = play(castleFen, 'e1g1')!.fen;
    const promotionFen = '8/6P1/8/8/8/8/8/k6K w - - 0 1';
    const afterPromotion = play(promotionFen, 'g7g8q')!.fen;

    
    expect(moveBetween(START, afterE4)).toEqual({ from: 'e2', to: 'e4', direction: 'forward' });
    expect(moveBetween(captureFen, afterCapture)).toEqual({
      from: 'e4',
      to: 'd5',
      captured: 'p',
      direction: 'forward',
    });
    expect(moveBetween(castleFen, afterCastle)).toMatchObject({
      from: 'e1',
      to: 'g1',
      direction: 'forward',
    });
    expect(moveBetween(promotionFen, afterPromotion)).toMatchObject({
      from: 'g7',
      to: 'g8',
      promotion: 'q',
      direction: 'forward',
    });
  });

  it('перемотка назад и откат хода — тоже ход, только в обратную сторону', () => {
    
    const afterE4 = play(START, 'e2e4')!.fen;
    const captureFen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    const afterCapture = play(captureFen, 'e4d5')!.fen;

    
    expect(moveBetween(afterE4, START)).toEqual({ from: 'e4', to: 'e2', direction: 'back' });
    
    expect(moveBetween(afterCapture, captureFen)).toEqual({
      from: 'd5',
      to: 'e4',
      direction: 'back',
    });
  });

  it('другая позиция, тот же FEN и мусор — это не ход', () => {
    
    const unrelated = '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1';

    
    expect(moveBetween(START, unrelated)).toBeNull();
    expect(moveBetween(START, START)).toBeNull();
    expect(moveBetween('совсем не fen', unrelated)).toBeNull();
    expect(moveBetween(START, 'мусор')).toBeNull();
    expect(moveBetween(START, '')).toBeNull();
  });

  it('та же пара позиций разбирается один раз: её спрашивают анимация и звук', () => {
    
    const afterE4 = play(START, 'e2e4')!.fen;

    
    const first = moveBetween(START, afterE4);
    const second = moveBetween(START, afterE4);

    
    expect(second).toBe(first);
  });

  it('другая пара позиций считается заново (кэш не «последний ответ на всё»)', () => {
    
    const afterE4 = play(START, 'e2e4')!.fen;
    const afterE5 = play(afterE4, 'e7e5')!.fen;

    
    const first = moveBetween(START, afterE4);
    const second = moveBetween(afterE4, afterE5);

    
    expect(second).not.toBe(first);
    expect(second).toMatchObject({ from: 'e7', to: 'e5', direction: 'forward' });
  });
});
