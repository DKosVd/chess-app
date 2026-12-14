import { describe, expect, it } from 'vitest';
import { navChildActive } from '@/features/shell/utils/nav-child-active';


describe('Подсветка подпункта меню', () => {
  it('подпункт без параметров активен по одному пути', () => {
    expect(navChildActive('/training-room/drills', '/training-room/drills', '')).toBe(true);
    
    expect(navChildActive('/training-room/drills', '/training-room/drills/42', '')).toBe(true);
    expect(navChildActive('/training-room/drills', '/training-room/puzzles', '')).toBe(false);
  });

  it('подпункт с параметрами активен, только когда его раздел совпал', () => {
    const ideas = '/catalog?tab=ideas';
    expect(navChildActive(ideas, '/catalog', '?tab=ideas')).toBe(true);
    expect(navChildActive(ideas, '/catalog', '?tab=games')).toBe(false);
    expect(navChildActive(ideas, '/catalog', '')).toBe(false);
  });

  it('фильтры списка не снимают подсветку раздела', () => {
    
    expect(navChildActive('/catalog?tab=courses', '/catalog', '?tab=courses&premium=false')).toBe(
      true,
    );
  });

  it('страница курса из адреса раздела не делает подпункт активным', () => {
    
    expect(navChildActive('/catalog?tab=courses', '/catalog/courses/abc', '')).toBe(false);
  });
});
