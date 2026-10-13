import { describe, expect, it } from 'vitest';
import type { Position } from '@/api/session';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import { themeQueue } from '@/features/plan/hooks/use-theme-run';




function threePositions(): Position[] {
  const [first, second, third] = DEMO_POSITIONS;
  if (!first || !second || !third) throw new Error('В сиде моков нет трёх позиций');
  return [first, second, third];
}

describe('Очередь прогона темы', () => {
  it('без выбранной задачи играет всю очередь — как «Начать»', () => {
    
    const positions = threePositions();

    
    expect(themeQueue(positions)).toEqual(positions);
  });

  it('с выбранной задачей начинает с неё и идёт дальше по списку', () => {
    
    const [first, second, third] = threePositions() as [Position, Position, Position];

    
    const queue = themeQueue([first, second, third], second.id);

    
    expect(queue).toEqual([second, third]);
  });

  it('выбор последней задачи даёт очередь из одной позиции', () => {
    
    const [first, second, third] = threePositions() as [Position, Position, Position];

    
    expect(themeQueue([first, second, third], third.id)).toEqual([third]);
  });

  it('незнакомый id (список обновился) не ломает старт: играем очередь целиком', () => {
    
    const positions = threePositions();

    
    expect(themeQueue(positions, '9f0d3b6e-0000-4000-8000-000000000000')).toEqual(positions);
  });

  it('пустая очередь остаётся пустой', () => {
    
    expect(themeQueue([], DEMO_POSITIONS[0]?.id)).toEqual([]);
  });
});
