import { describe, expect, it } from 'vitest';
import { isGroupOpen, nextOpenGroup } from '@/features/shell/utils/sidebar-groups';


describe('Меню: раскрытые группы', () => {
  it('нажатие на новую группу закрывает прежнюю', () => {
    
    const next = nextOpenGroup('training', 'catalog');

    
    expect(next).toBe('catalog');
    expect(isGroupOpen({ id: next }, 'training', true)).toBe(false);
    expect(isGroupOpen({ id: next }, 'catalog', false)).toBe(true);
  });

  it('повторное нажатие закрывает свою группу', () => {
    
    const next = nextOpenGroup('catalog', 'catalog');

    
    expect(next).toBeNull();
    expect(isGroupOpen({ id: next }, 'catalog', true)).toBe(false);
  });

  it('без выбора человека открыта группа текущего раздела', () => {
    
    expect(isGroupOpen(null, 'training', true)).toBe(true);
    expect(isGroupOpen(null, 'training', false)).toBe(false);
  });
});
