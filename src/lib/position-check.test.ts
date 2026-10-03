import { describe, expect, it } from 'vitest';
import { DEFAULT_POSITION } from 'chess.js';
import { START_SETUP, setupFromFen, type PositionSetup } from './board-setup';
import { checkPosition, type PositionCheck, type PositionFlawId } from './position-check';


function setupOf(fen: string): PositionSetup {
  const setup = setupFromFen(fen);
  if (!setup) throw new Error(`не разобран: ${fen}`);
  return setup;
}


function flawOf(fen: string): PositionFlawId | null {
  const result: PositionCheck = checkPosition(setupOf(fen));
  return result.ok ? null : result.flaw;
}

describe('Проверка позиции: разбирать нельзя', () => {
  
  const FLAWS: readonly (readonly [PositionFlawId, string])[] = [
    
    ['noWhiteKing', '8/8/8/8/8/8/8/4k3 w - - 0 1'],
    ['noWhiteKing', '8/8/8/8/8/8/8/8 w - - 0 1'],
    ['noBlackKing', '4K3/8/8/8/8/8/8/8 w - - 0 1'],
    ['extraKing', 'K3K3/8/8/8/8/8/8/7k w - - 0 1'],
    ['extraKing', '7k/8/8/8/8/8/8/K2k4 w - - 0 1'],
    
    ['pawnOnEdgeRow', '4k3/8/8/8/8/8/8/P3K3 w - - 0 1'],
    ['pawnOnEdgeRow', 'p3k3/8/8/8/8/8/8/4K3 w - - 0 1'],
    ['tooManyPawns', '4k3/8/8/8/8/P7/PPPPPPPP/4K3 w - - 0 1'],
    ['tooManyPawns', '4k3/pppppppp/p7/8/8/8/8/4K3 w - - 0 1'],
    
    ['tooManyPieces', '4k3/8/8/8/QQQQQQQQ/8/PPPPPPPP/4K3 w - - 0 1'],
    ['tooManyPieces', '4k3/pppppppp/8/qqqqqqqq/8/8/8/4K3 w - - 0 1'],
    
    ['kingsAdjacent', '8/8/8/8/8/8/8/kK6 w - - 0 1'],
    ['opponentInCheck', 'R3k3/8/8/8/8/8/8/4K3 w - - 0 1'],
    ['opponentInCheck', '4k3/8/8/8/8/8/8/4K2r b - - 0 1'],
    
    ['castlingWithoutRook', '4k3/8/8/8/8/8/8/4K3 w K - 0 1'],
    ['castlingWithoutRook', '4k3/8/8/8/8/8/8/5K2 w Q - 0 1'],
    
    ['enPassantWithoutPawn', '4k3/8/8/8/8/8/8/4K3 w - e6 0 1'],
    ['enPassantWithoutPawn', '4k3/8/8/8/8/8/8/4K3 w - e3 0 1'],
    ['enPassantWithoutPawn', '4k3/8/3q4/3pP3/8/8/8/4K3 w - d6 0 1'],
    ['enPassantWithoutPawn', '4k3/8/8/3PP3/8/8/8/4K3 w - d6 0 1'],
    
    ['noWhiteKing', '8/8/8/8/8/8/8/P7 w K e3 0 1'],
  ];

  it.each(FLAWS)('причина отказа: %s', (flaw, fen) => {
    expect(flawOf(fen), fen).toBe(flaw);
  });
});

describe('Проверка позиции: разбирать можно', () => {
  it('начальная расстановка разбору годится', () => {
    expect(checkPosition(START_SETUP)).toEqual({ ok: true });
  });

  it.each([
    DEFAULT_POSITION,
    
    'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 4 4',
    
    '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
    '4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 1',
    
    '4k3/8/8/8/8/8/8/4K3 b - - 0 1',
  ])('позиция годится: %s', (fen) => {
    expect(checkPosition(setupOf(fen))).toEqual({ ok: true });
  });
});
