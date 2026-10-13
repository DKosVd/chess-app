import { describe, expect, it } from 'vitest';
import type { Position } from '@/api/session';
import { positionMeta } from '@/features/session/utils/position-meta';




function position(fields: Partial<Position> = {}): Position {
  return {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
    pgn: '1. e4',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    sideToMove: 'w',
    topic: 'Тактика',
    editorialRating: 1200,
    questionTitle: 'Вилка',
    status: 'PUBLISHED',
    ...fields,
  };
}

describe('Подпись позиции', () => {
  it('тема и подтема идут через разделитель', () => {
    
    expect(positionMeta(position({ topic: 'Тактика', subtopic: 'Вилки' }))).toBe('Тактика · Вилки');
  });

  it('подтемы нет — подпись из одной темы, без разделителя', () => {
    
    expect(positionMeta(position({ subtopic: null }))).toBe('Тактика');
    expect(positionMeta(position())).toBe('Тактика');
  });

  it('подтема есть, темы нет — показываем то, что пришло', () => {
    
    expect(positionMeta(position({ topic: '', subtopic: 'Вилки' }))).toBe('Вилки');
  });

  it('пробельное поле значением не считается', () => {
    
    expect(positionMeta(position({ topic: 'Тактика', subtopic: '   ' }))).toBe('Тактика');
  });

  it('показывать нечего — подписи нет вовсе', () => {
    
    expect(positionMeta(position({ topic: '  ', subtopic: null }))).toBeUndefined();
  });
});
