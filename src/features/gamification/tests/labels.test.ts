import { describe, expect, it } from 'vitest';
import type { Achievement, ShopItem } from '@/api/gamification';
import {
  achievementColor,
  achievementTitle,
  humanizeKey,
  shopItemColor,
  shopItemTitle,
} from '@/features/gamification/utils/labels';



const ACHIEVEMENT: Achievement = {
  code: 'TASKS_50',
  category: 'TASKS',
  done: 37,
  target: 50,
  unlocked: false,
  unlockedAt: null,
  xp: 60,
  pebbles: 25,
  titleKey: 'tasks-50',
  title: null,
  description: null,
  color: null,
};

const SHOP_ITEM: ShopItem = {
  sku: 'piece-amber',
  category: 'pieces',
  price: 80,
  owned: false,
  titleKey: 'piece-amber',
  asset: null,
  title: null,
  description: null,
  color: null,
};

describe('Подписи карточек без серверного текста', () => {
  it('ключ превращается в читаемую подпись', () => {
    expect(humanizeKey('piece-amber')).toBe('Piece amber');
    expect(humanizeKey('TASKS_50')).toBe('TASKS 50');
    expect(humanizeKey('')).toBe('');
  });

  it('достижение: серверный текст главнее ключа, ключ — главнее кода', () => {
    expect(achievementTitle({ ...ACHIEVEMENT, title: 'Полсотни' })).toBe('Полсотни');
    expect(achievementTitle(ACHIEVEMENT)).toBe('Tasks 50');
    expect(achievementTitle({ ...ACHIEVEMENT, titleKey: null })).toBe('TASKS 50');
  });

  it('достижение: цвет берётся серверный, иначе — по категории', () => {
    expect(achievementColor({ ...ACHIEVEMENT, color: 'var(--gold)' })).toBe('var(--gold)');
    expect(achievementColor(ACHIEVEMENT)).toBe('var(--accent)');
    expect(achievementColor({ ...ACHIEVEMENT, category: null })).toBe('var(--accent)');
  });

  it('товар: текст из titleKey, цвет — по категории', () => {
    expect(shopItemTitle({ ...SHOP_ITEM, title: 'Янтарные фигуры' })).toBe('Янтарные фигуры');
    expect(shopItemTitle(SHOP_ITEM)).toBe('Piece amber');
    expect(shopItemColor(SHOP_ITEM)).toBe('var(--gold)');
  });
});
