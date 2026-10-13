import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import {
  detectDiscoveredCheck,
  detectFork,
  detectHangingPiece,
  detectPin,
  isPassedPawn,
  isSacrifice,
  kingSquare,
  netGain,
} from '@/features/game-review/utils/tactics';




function play(fen: string, san: string) {
  return new Chess(fen).move(san);
}

describe('SEE: сколько выигрывает сторона, чей ход', () => {
  it('свободное взятие ладьи — пять пешек', () => {
    
    const chess = new Chess('7k/8/8/3r4/8/8/8/3QK3 w - - 0 1');

    
    expect(netGain(chess, 'd5')).toBe(5);
  });

  it('взятие защищённой ладьи ферзём — брать невыгодно', () => {
    
    const chess = new Chess('7k/8/2p5/3r4/8/8/8/3QK3 w - - 0 1');

    
    expect(netGain(chess, 'd5')).toBe(0);
  });

  it('взятие с пустой клетки — нуль', () => {
    
    const chess = new Chess('7k/8/2p5/8/8/8/8/3QK3 w - - 0 1');

    
    expect(netGain(chess, 'd5')).toBe(0);
  });

  it.each([
    ['пешка e4 и конь f4', '7k/8/8/3r4/4PN2/8/8/3QK3 w - - 0 1'],
    ['пешка e4 и конь c3', '7k/8/8/3r4/4P3/2N5/8/3QK3 w - - 0 1'],
    ['ферзь d6 перечислен раньше коня c3', '7k/8/3Q4/3r4/8/2N5/8/4K3 w - - 0 1'],
  ])('из двух атакующих бьёт меньшую по цене фигуру (%s)', (_name, fen) => {
    
    const chess = new Chess(fen);

    
    expect(netGain(chess, 'd5')).toBe(5);
  });
});

describe('Жертва: отдаём больше, чем берём', () => {
  it('подставленный ферзь — жертва', () => {
    
    const before = new Chess('7k/8/2p5/8/8/8/8/3QK3 w - - 0 1');
    const move = play(before.fen(), 'Qd5');

    
    expect(isSacrifice(before, move)).toBe(true);
  });

  it('свободное взятие ладьи — не жертва', () => {
    
    const before = new Chess('7k/8/8/3r4/8/8/8/3QK3 w - - 0 1');
    const move = play(before.fen(), 'Qxd5');

    
    expect(isSacrifice(before, move)).toBe(false);
  });

  it('взятие ладьи ферзём — жертва: ферзя отдали, ладью взяли', () => {
    
    const before = new Chess('7k/8/2p5/3r4/8/8/8/3QK3 w - - 0 1');
    const move = play(before.fen(), 'Qxd5');

    
    
    expect(isSacrifice(before, move)).toBe(true);
  });

  describe('Детекторы мотивов', () => {
    it('клетка короля — по цвету', () => {
      
      const chess = new Chess('7k/8/8/8/8/8/8/4K3 w - - 0 1');

      
      expect(kingSquare(chess, 'b')).toBe('h8');
      expect(kingSquare(chess, 'w')).toBe('e1');
    });

    it('вилка: король и фигура — королевская, две цели — обычная', () => {
      
      const royal = new Chess('k3r3/2N5/8/8/8/8/8/4K3 b - - 0 1');
      
      const plain = new Chess('r3r2k/2N5/8/8/8/8/8/4K3 b - - 0 1');

      
      const royalFork = detectFork(royal, 'c7', 'w');
      expect(royalFork?.royal).toBe(true);
      expect(royalFork?.targets.map((target) => target.square)).toContain('a8');

      const plainFork = detectFork(plain, 'c7', 'w');
      expect(plainFork?.royal).toBe(false);
      expect(plainFork?.targets).toHaveLength(2);
    });

    it('вилки нет: одна цель или ни одной', () => {
      
      const single = new Chess('r6k/2N5/8/8/8/8/8/4K3 b - - 0 1');
      const none = new Chess('7k/8/8/8/8/8/8/3QK3 w - - 0 1');
      
      const onlyKing = new Chess('k7/2N5/8/8/8/8/8/4K3 b - - 0 1');

      
      expect(detectFork(single, 'c7', 'w')).toBeNull();
      expect(detectFork(none, 'd1', 'w')).toBeNull();
      expect(detectFork(onlyKing, 'c7', 'w')).toBeNull();
    });

    it('связка: фигура на линии с королём', () => {
      
      const chess = new Chess('8/3k4/2n5/1B6/8/8/8/4K3 b - - 0 1');

      
      expect(detectPin(chess, 'b5', 'w')?.square).toBe('c6');
    });

    it('связка: ладья и ферзь ведут луч по прямым и диагоналям', () => {
      
      const rook = new Chess('4k3/4n3/8/8/8/8/8/4R1K1 b - - 0 1');
      
      const queen = new Chess('3k4/8/8/3n4/8/8/8/3QK3 b - - 0 1');

      
      expect(detectPin(rook, 'e1', 'w')?.square).toBe('e7');
      expect(detectPin(queen, 'd1', 'w')?.square).toBe('d5');
    });

    it('связки нет: своя фигура на линии, чужая фигура без короля за ней, не луч, пустая клетка', () => {
      
      const own = new Chess('8/3k4/2N5/1B6/8/8/8/4K3 b - - 0 1');
      const rookBehind = new Chess('6k1/3r4/2n5/1B6/8/8/8/4K3 b - - 0 1');
      const king = new Chess('8/3k4/8/1B6/8/8/8/4K3 w - - 0 1');

      
      expect(detectPin(own, 'b5', 'w')).toBeNull();
      expect(detectPin(rookBehind, 'b5', 'w')).toBeNull();
      expect(detectPin(king, 'e1', 'w')).toBeNull();
      
      expect(detectPin(king, 'a1', 'w')).toBeNull();
    });

    it('вскрытый шах: ход открывает линию на короля', () => {
      
      const before = new Chess('4k3/8/8/8/8/8/4N3/4RK2 w - - 0 1');
      const after = new Chess(before.fen());
      after.move('Nd4');

      
      expect(detectDiscoveredCheck(before, after, 'w', 'd4')).toBe(true);
    });

    it('вскрытый шах бывает и за чёрных', () => {
      
      const before = new Chess('k3r3/4n3/8/8/8/8/8/4K3 b - - 0 1');
      const after = new Chess(before.fen());
      after.move('Ng6');

      
      expect(detectDiscoveredCheck(before, after, 'b', 'g6')).toBe(true);
    });

    it('прямой шах вскрытым не считается', () => {
      
      const before = new Chess('7k/7r/8/8/8/8/8/4K2R w - - 0 1');
      const after = new Chess(before.fen());
      after.move('Rxh7');

      
      expect(detectDiscoveredCheck(before, after, 'w', 'h7')).toBe(false);
    });

    it('вскрытого шаха нет: линия и так открыта или закрыта после хода', () => {
      
      const opened = new Chess('4k3/8/8/8/8/8/8/4RK2 b - - 0 1');
      const quiet = new Chess('4k3/8/8/8/8/8/4N3/4RK2 b - - 0 1');

      
      expect(detectDiscoveredCheck(opened, opened, 'w', 'f1')).toBe(false);
      expect(detectDiscoveredCheck(quiet, quiet, 'w', 'd4')).toBe(false);
    });

    it('проходная пешка: чужих пешек на вертикали и соседних впереди нет', () => {
      
      const passed = new Chess('7k/8/8/4P3/8/8/8/4K3 w - - 0 1');
      const blocked = new Chess('7k/8/3p4/4P3/8/8/8/4K3 w - - 0 1');
      
      const black = new Chess('7k/8/8/3p4/8/8/8/4K3 w - - 0 1');

      
      expect(isPassedPawn(passed, 'e5', 'w')).toBe(true);
      expect(isPassedPawn(blocked, 'e5', 'w')).toBe(false);
      expect(isPassedPawn(black, 'd5', 'b')).toBe(true);
      
      expect(isPassedPawn(blocked, 'e1', 'w')).toBe(false);
      expect(isPassedPawn(blocked, 'd6', 'w')).toBe(false);
      
      expect(isPassedPawn(passed, 'd4', 'w')).toBe(false);
    });

    it('висящая фигура: выгодное взятие ценной фигуры', () => {
      
      const chess = new Chess('7k/8/8/3r4/8/8/8/3RK3 w - - 0 1');

      
      const hanging = detectHangingPiece(chess);

      
      expect(hanging).toEqual({ square: 'd5', type: 'r', gain: 5 });
    });

    it('висящей фигуры нет: нечего брать или берётся мелочь', () => {
      
      const quiet = new Chess('7k/8/8/8/8/8/8/4K2R w - - 0 1');
      const pawn = new Chess('7k/8/8/3p4/8/8/8/3RK3 w - - 0 1');

      
      expect(detectHangingPiece(quiet)).toBeNull();
      expect(detectHangingPiece(pawn)).toBeNull();
    });

    it('висящая фигура: из двух берётся та, где выигрыш больше', () => {
      
      const chess = new Chess('3r3k/8/8/1b6/8/2N5/8/3QK3 w - - 0 1');

      
      const hanging = detectHangingPiece(chess);

      
      expect(hanging).toEqual({ square: 'd8', type: 'r', gain: 5 });
    });

    it('висящая фигура: невыгодное взятие пропускается', () => {
      
      const chess = new Chess('7k/8/8/3r4/3b4/8/8/3QK3 w - - 0 1');

      
      expect(detectHangingPiece(chess)).toBeNull();
    });
  });
  it('конь берёт ферзя — не жертва', () => {
    
    const before = new Chess('7k/8/8/3q4/8/2N5/8/4K3 w - - 0 1');
    const move = play(before.fen(), 'Nxd5');

    
    expect(isSacrifice(before, move)).toBe(false);
  });
});
