import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { isSacrifice, netGain } from './tactics';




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

  it('конь берёт ферзя — не жертва', () => {
    
    const before = new Chess('7k/8/8/3q4/8/2N5/8/4K3 w - - 0 1');
    const move = play(before.fen(), 'Nxd5');

    
    expect(isSacrifice(before, move)).toBe(false);
  });
});
