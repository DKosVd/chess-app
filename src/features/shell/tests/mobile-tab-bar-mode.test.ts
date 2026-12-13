import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import {
  activeTabOf,
  hasPendingNav,
  MOBILE_TABS,
} from '@/features/shell/utils/mobile-tab-bar-mode';


describe('Нижняя панель: какая цель активна', () => {
  it('порядок целей — главная, тренировка, каталог, задания, профиль', () => {
    
    expect(MOBILE_TABS).toEqual(['home', 'training', 'catalog', 'tasks', 'profile']);
  });

  it('главная активна только на корне', () => {
    
    expect(activeTabOf(ROUTES.home)).toBe('home');
    expect(activeTabOf(ROUTES.analysis)).toBeNull();
  });

  it('тренировка и каталог активны на своих подстраницах', () => {
    
    expect(activeTabOf(ROUTES.trainingRoom)).toBe('training');
    expect(activeTabOf(ROUTES.trainDrills)).toBe('training');
    expect(activeTabOf(ROUTES.catalog)).toBe('catalog');
    expect(activeTabOf(ROUTES.course.replace(':id', 'abc'))).toBe('catalog');
  });

  it('задания важнее тренировки на вложенном адресе', () => {
    
    expect(activeTabOf(ROUTES.tasks)).toBe('tasks');
    expect(activeTabOf(`${ROUTES.tasks}/position-1`)).toBe('tasks');
  });

  it('профиль активен и на своих подстраницах', () => {
    
    expect(activeTabOf(ROUTES.profile)).toBe('profile');
    expect(activeTabOf(`${ROUTES.profile}/achievements`)).toBe('profile');
  });

  it('страница вне целей панели не делает активной ни одну', () => {
    
    expect(activeTabOf(ROUTES.stats)).toBeNull();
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
