import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MOVE_LIST_VIEW,
  MOVE_LIST_VIEWS,
  toggledMoveListView,
} from '@/features/board/utils/move-list-view';


describe('Вид панели ходов', () => {
  it('значений ровно два, и умолчание — таблица', () => {
    
    expect(MOVE_LIST_VIEWS).toEqual(['table', 'inline']);
    expect(DEFAULT_MOVE_LIST_VIEW).toBe('table');
  });

  it('переключатель ведёт в другое положение и возвращает обратно', () => {
    
    expect(toggledMoveListView('table')).toBe('inline');
    expect(toggledMoveListView('inline')).toBe('table');
  });
});
