import { describe, expect, it } from 'vitest';
import { buildGuessLine, startPlyOfFen } from '@/features/drills/utils/guess-moves';


describe('startPlyOfFen', () => {
  
  const plies = buildGuessLine('1. e4 e5 2. Nf3');

  it('позиция середины партии — окно начинается с её полухода', () => {
    
    const fen = plies[2]?.fen as string;

    
    expect(startPlyOfFen(plies, fen)).toBe(2);
  });

  it('FEN со счётчиками не мешает: доска, сторона и права важнее номеров', () => {
    
    const before = plies[2]?.fen ?? '';
    const fen = `${before.split(' ').slice(0, 4).join(' ')} 7 42`;

    
    expect(startPlyOfFen(plies, fen)).toBe(2);
  });

  it('позиция после последнего хода — окно сразу за концом партии', () => {
    
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2';

    
    expect(startPlyOfFen(plies, fen)).toBe(plies.length);
  });

  it('чужой позиции в партии нет — окно задаёт сервер', () => {
    
    expect(startPlyOfFen(plies, '8/8/8/8/8/8/8/8 w - - 0 1')).toBeNull();
  });

  it('пустая партия — тоже `null`, а не падение', () => {
    expect(startPlyOfFen([], '8/8/8/8/8/8/8/8 w - - 0 1')).toBeNull();
  });
});
