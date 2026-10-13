import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import {
  activeTabOf,
  hasPendingNav,
  MOBILE_TABS,
} from '@/features/shell/utils/mobile-tab-bar-mode';


describe('Нижняя панель: какая цель активна', () => {
  it('порядок целей — слева профиль, по центру главная, справа меню', () => {
    
    expect(MOBILE_TABS).toEqual(['profile', 'home', 'menu']);
  });

  it('главная активна только на корне', () => {
    
    expect(activeTabOf(ROUTES.home, false)).toBe('home');
    expect(activeTabOf(ROUTES.analysis, false)).toBeNull();
  });

  it('профиль активен и на своих подстраницах', () => {
    
    expect(activeTabOf(ROUTES.profile, false)).toBe('profile');
    expect(activeTabOf(`${ROUTES.profile}/achievements`, false)).toBe('profile');
  });

  it('страница вне целей панели не делает активной ни одну', () => {
    
    expect(activeTabOf(ROUTES.stats, false)).toBeNull();
  });

  it('открытая шторка — состояние цели «Меню», а не адреса', () => {
    
    expect(activeTabOf(ROUTES.home, true)).toBe('menu');
    expect(activeTabOf(ROUTES.stats, true)).toBe('menu');
  });
});

describe('Нижняя панель: ожидающая работа', () => {
  it('без метрик и с пустой картой точки нет', () => {
    
    expect(hasPendingNav(undefined)).toBe(false);
    expect(hasPendingNav({})).toBe(false);
  });

  it('метрика раздела даёт точку', () => {
    
    const metrics = { review: { value: '2', title: 'Ждёт повторения' } };

    
    expect(hasPendingNav(metrics)).toBe(true);
  });
});
