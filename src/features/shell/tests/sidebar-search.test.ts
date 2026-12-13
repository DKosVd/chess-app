import { House, PuzzlePiece } from '@phosphor-icons/react';
import { describe, expect, it } from 'vitest';
import type { NavItem } from '@/features/access/constants';
import { filterNavItems } from '@/features/shell/utils/sidebar-search';


const ITEMS: NavItem[] = [
  { id: 'home', href: '/', label: 'Главная', icon: House },
  {
    id: 'training',
    href: '/training-room',
    label: 'Тренировка',
    icon: House,
    children: [
      { id: 'trainPuzzles', href: '/training-room/puzzle', label: 'Пазлы', icon: PuzzlePiece },
      { id: 'trainDrills', href: '/training-room/drill', label: 'Дриллы', icon: PuzzlePiece },
    ],
  },
  { id: 'catalog', href: '/catalog', label: 'Каталог', icon: House },
];

describe('Поиск по меню', () => {
  it('пустой запрос возвращает меню целиком', () => {
    expect(filterNavItems(ITEMS, '   ')).toEqual(ITEMS);
  });

  it('находит пункт по части названия без учёта регистра', () => {
    expect(filterNavItems(ITEMS, '  КАТАЛ ')).toEqual([ITEMS[2]]);
  });

  it('совпавший раздел показывает все свои подпункты', () => {
    const [training] = filterNavItems(ITEMS, 'тренировка');
    expect(training.children).toHaveLength(2);
  });

  it('совпавший подпункт оставляет родителя с одним этим подпунктом', () => {
    const result = filterNavItems(ITEMS, 'пазл');
    expect(result).toHaveLength(1);
    expect(result[0].label).toBe('Тренировка');
    expect(result[0].children?.map((child) => child.label)).toEqual(['Пазлы']);
  });

  it('без совпадений список пуст', () => {
    expect(filterNavItems(ITEMS, 'шахматы 5d')).toEqual([]);
  });
});
