import { describe, expect, it } from 'vitest';
import type { DrillGame } from '@/api/drills';
import { guessSide, sideOfPlayer } from '@/features/drills/utils/guess-side';



const GAME: DrillGame = {
  white: 'Алехин, Александр',
  black: 'Капабланка, Хосе Рауль',
};

describe('GUESS: чья сторона', () => {
  it('имя игрока из фильтра решает сторону, а не чётность `startPly`', () => {
    
    const item = { startPly: 0, game: GAME };

    
    expect(guessSide(item, { player: 'Капабланка, Хосе Рауль' })).toBe('b');
    expect(guessSide(item, { player: 'Алехин, Александр' })).toBe('w');
  });

  it('регистр и лишние пробелы в имени не важны', () => {
    
    expect(guessSide({ startPly: 0, game: GAME }, { player: '  капабланка, хосе рауль ' })).toBe(
      'b',
    );
  });

  it('фильтр стороны контракта сильнее чётности, если имени в партии нет', () => {
    
    const item = { startPly: 0, game: null };

    
    expect(guessSide(item, { player: 'Неизвестный', color: 'b' })).toBe('b');
    
    expect(guessSide(item, { player: 'Неизвестный' })).toBe('w');
  });

  it('без фильтра работает сторона карточки: `colorToMove`, затем чётность', () => {
    
    expect(guessSide({ colorToMove: 'b', startPly: 0 })).toBe('b');
    expect(guessSide({ startPly: 0 })).toBe('w');
    expect(guessSide({ startPly: 3 })).toBe('b');
  });
});

describe('GUESS: имя в партии', () => {
  it('находит сторону по имени и молчит, если игрока нет', () => {
    
    expect(sideOfPlayer(GAME, 'Алехин, Александр')).toBe('w');
    expect(sideOfPlayer(GAME, 'Карпов, Анатолий')).toBeNull();
    expect(sideOfPlayer(null, 'Алехин, Александр')).toBeNull();
    expect(sideOfPlayer(GAME, '   ')).toBeNull();
  });
});
