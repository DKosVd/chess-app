import { describe, expect, it } from 'vitest';
import { withArrow, type DrawnArrow } from '@/features/board/utils/board-arrows';



const ARROW: DrawnArrow = { from: 'e2', to: 'e4', role: 'success' };

describe('Рисованные стрелки: список', () => {
  it('новая стрелка встаёт сверху — свежая мысль читается последней', () => {
    
    const arrows = withArrow([ARROW], 'g1', 'f3', 'success');

    
    expect(arrows.map((arrow) => `${arrow.from}${arrow.to}`)).toEqual(['e2e4', 'g1f3']);
  });

  it('повторная стрелка тем же направлением снимает нарисованную', () => {
    
    const arrows = withArrow([ARROW], 'e2', 'e4', 'success');

    
    expect(arrows).toEqual([]);
  });

  it('другой цвет перекрашивает стрелку, а не задваивает её', () => {
    
    const arrows = withArrow([ARROW], 'e2', 'e4', 'danger');

    
    expect(arrows).toEqual([{ from: 'e2', to: 'e4', role: 'danger' }]);
  });

  it('обратная стрелка — своя: пары «туда» и «обратно» живут вместе', () => {
    
    const arrows = withArrow([ARROW], 'e4', 'e2', 'success');

    
    expect(arrows).toHaveLength(2);
  });
});
