import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import type { MoveLabel } from '@/features/game-review/utils/classification';
import { buildMoveHint, type MoveHintInput } from '@/features/game-review/utils/hints';



const HINTS = STR.gameReview.hints;


function hint(
  fen: string,
  san: string,
  label: MoveLabel | null,
  extra: { ply?: number; isSacrifice?: boolean; best?: string | null; fenBefore?: string } = {},
): string {
  const after = new Chess(fen);
  const move = after.move(san);
  return buildMoveHint({
    fenBefore: extra.fenBefore ?? new Chess(fen).fen(),
    fenAfter: after.fen(),
    move,
    ply: extra.ply ?? 30,
    label,
    isSacrifice: extra.isSacrifice ?? false,
    bestMoveSan: extra.best ?? null,
  });
}

describe('Подсказка: приоритет мотивов', () => {
  it('мат перебивает всё остальное', () => {
    
    const text = hint('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', 'Re8', 'best');

    
    expect(text).toBe(HINTS.mate);
  });

  it('висящая фигура важнее общей фразы про ошибку', () => {
    
    const text = hint('7k/8/2p5/8/8/8/8/3QK3 w - - 0 1', 'Qd5', 'blunder');

    
    expect(text).toBe(HINTS.hanging.replace('{piece}', 'ферзь').replace('{square}', 'd5'));
  });

  it('упущение рассказывает про выигрыш, а не про фигуру под боем', () => {
    
    const text = hint('7k/8/2p5/8/8/8/8/3QK3 w - - 0 1', 'Qd5', 'miss', { best: 'Nf3' });

    
    expect(text).toBe(HINTS.miss.replace('{best}', 'Nf3'));
  });

  it('вилка рассказывается раньше связки и жертвы', () => {
    
    const text = hint('r3r2k/8/4N3/8/8/8/8/6K1 w - - 0 1', 'Nc7', 'best');

    
    expect(text).toBe(HINTS.fork.replace('{pieces}', 'ладья и ладья'));
  });

  it('королевская вилка называет короля', () => {
    
    const text = hint('k3r3/8/4N3/8/8/8/8/6K1 w - - 0 1', 'Nc7', 'best');

    
    expect(text).toBe(HINTS.forkRoyal.replace('{pieces}', 'ладья'));
  });
  it('под вилкой с висящей фигурой мотив не называется', () => {
    
    const text = hint('rk2r3/8/4N3/8/8/8/8/6K1 w - - 0 1', 'Nc7', 'best');

    
    expect(text).toBe(HINTS.best);
  });

  it('королевская вилка с двумя целями перечисляет их без второго «и»', () => {
    
    const text = hint('k3r3/8/4N3/3r4/8/8/8/6K1 w - - 0 1', 'Nc7', 'best');

    
    expect(text).toBe(HINTS.forkRoyal.replace('{pieces}', 'ладья и ладья'));
  });

  it('вилка из трёх фигур перечисляет их через запятую', () => {
    
    const text = hint('r3r2k/8/4N3/3r4/8/8/8/6K1 w - - 0 1', 'Nc7', 'best');

    
    expect(text).toBe(HINTS.fork.replace('{pieces}', 'ладья, ладья и ладья'));
  });
});

describe('Подсказка: мотивы хороших ходов', () => {
  it('связка', () => {
    
    const text = hint('8/3k4/2n5/8/8/3B4/8/4K3 w - - 0 1', 'Bb5', 'best');

    expect(text).toBe(HINTS.pin);
  });

  it('вскрытый шах', () => {
    
    const text = hint('4k3/8/8/8/8/8/4N3/4RK2 w - - 0 1', 'Nd4', 'best');

    expect(text).toBe(HINTS.discoveredCheck);
  });

  it('жертва', () => {
    
    const text = hint('7k/8/8/8/8/8/8/4K2R w - - 0 1', 'Rf1', 'great', { isSacrifice: true });

    expect(text).toBe(HINTS.sacrifice);
  });

  it('взятие ценной фигуры', () => {
    
    const text = hint('7k/7r/8/8/8/8/8/4K2R w - - 0 1', 'Rxh7', 'best');

    expect(text).toBe(HINTS.capture.replace('{piece}', 'ладью'));
  });

  it('проходная пешка', () => {
    
    const text = hint('7k/8/8/8/4P3/8/8/4K3 w - - 0 1', 'e5', 'best');

    expect(text).toBe(HINTS.passedPawn);
  });

  it('рокировка', () => {
    
    const text = hint('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O', 'best');

    expect(text).toBe(HINTS.castle);
  });

  it('длинная рокировка', () => {
    
    const text = hint('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1', 'O-O-O', 'best');

    expect(text).toBe(HINTS.castle);
  });

  it('взятие пешки фигурой не называется выигрышем фигуры', () => {
    
    const text = hint('7k/7p/8/8/8/8/8/4K2R w - - 0 1', 'Rxh7', 'best');

    
    expect(text).toBe(HINTS.best);
  });

  it('развитие — только с последней линии', () => {
    
    const fen = 'rnbqkb1r/pppppppp/5n2/8/8/5N2/PPPPPPPP/RNBQKB1R w KQkq - 0 1';
    const text = hint(fen, 'Ng5', 'best', { ply: 3 });

    
    expect(text).toBe(HINTS.best);
  });

  it('развитие за чёрных считается от восьмой линии', () => {
    
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 0 1';
    const text = hint(fen, 'Nf6', 'best', { ply: 4 });

    
    expect(text).toBe(HINTS.develop);
  });

  it('дебютные мотивы: центр и развитие', () => {
    
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

    
    expect(hint(start, 'e4', 'best', { ply: 1 })).toBe(HINTS.center);
    expect(hint(start, 'Nf3', 'best', { ply: 2 })).toBe(HINTS.develop);
  });

  it('в дебюте объясняем только центр и развитие, дальше — общая фраза', () => {
    
    const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

    
    expect(hint(start, 'a3', 'best', { ply: 1 })).toBe(HINTS.best);
  });

  it('общая фраза по метке, когда мотива нет', () => {
    
    const fen = '7k/8/8/8/8/8/8/4K2R w - - 0 1';

    
    expect(hint(fen, 'Rf1', 'brilliant')).toBe(HINTS.brilliant);
    expect(hint(fen, 'Rf1', 'great')).toBe(HINTS.great);
    expect(hint(fen, 'Rf1', 'best')).toBe(HINTS.best);
    expect(hint(fen, 'Rf1', 'excellent')).toBe(HINTS.excellent);
    expect(hint(fen, 'Rf1', 'good')).toBe(HINTS.good);
  });
});

describe('Подсказка: плохие ходы без мотива', () => {
  const fen = '7k/8/8/8/8/8/8/4K2R w - - 0 1';

  it.each([
    ['miss', HINTS.miss, HINTS.missShort],
    ['blunder', HINTS.blunder, HINTS.blunderShort],
    ['mistake', HINTS.mistake, HINTS.mistakeShort],
    ['inaccuracy', HINTS.inaccuracy, HINTS.inaccuracyShort],
  ] as const)('%s: с лучшим ходом и без него', (label, withBest, withoutBest) => {
    
    expect(hint(fen, 'Rf1', label, { best: 'Nf3' })).toBe(withBest.replace('{best}', 'Nf3'));
    expect(hint(fen, 'Rf1', label)).toBe(withoutBest);
  });
});

describe('Подсказка: чего не делаем', () => {
  it('ход без метки не объясняем', () => {
    expect(hint('7k/8/8/8/8/8/8/4K2R w - - 0 1', 'Rf1', null)).toBe('');
  });

  it('на битой позиции подсказки нет, а падения нет тоже', () => {
    
    const valid = new Chess('7k/8/8/8/8/8/8/4K2R w - - 0 1');
    const move = valid.move('Rf1');
    const input: MoveHintInput = {
      fenBefore: 'это не FEN',
      fenAfter: valid.fen(),
      move,
      ply: 30,
      label: 'best',
      isSacrifice: false,
      bestMoveSan: null,
    };

    
    expect(buildMoveHint(input)).toBe('');
  });
});
