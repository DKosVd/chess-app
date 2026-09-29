import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Router } from 'wouter';
import { RouteSkeleton } from '@/components/route-skeleton';
import { ROUTES } from '@/routes';




function renderWaiting(path: string) {
  window.history.pushState({}, '', path);
  return render(
    <Router>
      <RouteSkeleton />
    </Router>,
  );
}

describe('Ожидание по адресу', () => {
  it('главная ждёт своими карточками: план, ревью, неделя и прогресс', () => {
    
    renderWaiting(ROUTES.home);

    
    expect(document.querySelectorAll('header').length).toBe(1);
    const left = document.querySelector('div[class*="lg:grid-cols-[minmax(0,1fr)_20rem]"]');
    expect(left).not.toBeNull();
    expect(left?.querySelectorAll('div[class*="rounded-lg"][class*="bg-surface"]').length).toBe(4);
    
    expect(left?.querySelector('div[class*="h-1.5"]')).not.toBeNull();
    expect(left?.querySelectorAll('span[class*="text-[1.75rem]"]').length).toBe(2);
  });

  it('статистика ждёт показателями, графиком и списками', () => {
    
    renderWaiting(ROUTES.stats);

    
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    expect(document.querySelector('span[class*="text-[1.375rem]"]')).not.toBeNull();
    expect(document.querySelector('div[class*="aspect-[320/120]"]')).not.toBeNull();
    expect(document.querySelector('div[class*="last:border-b-0"]')).not.toBeNull();
    
    
    expect(document.querySelector('div[class*="aspect-square"][class*="rounded-none"]')).toBeNull();
    expect(
      document.querySelector('div[class*="aspect-square"][class*="rounded-full"]'),
    ).not.toBeNull();
  });

  it('ревью ждёт плитками позиций с превью', () => {
    
    renderWaiting(ROUTES.review);

    
    expect(
      document.querySelector('div[class*="aspect-square"][class*="rounded-none"]'),
    ).not.toBeNull();
    expect(document.querySelectorAll('div[class*="min-h-11"]').length).toBe(9);
    expect(document.querySelector('div[class*="aspect-[320/120]"]')).toBeNull();
  });

  it('каталог ждёт дорожкой вкладок и разделом со своими материалами', () => {
    
    renderWaiting(ROUTES.catalog);

    
    const track = document.querySelector('div[class*="bg-surface-2"][class*="rounded-lg"]');
    expect(track).not.toBeNull();
    expect(track?.querySelectorAll('div[class*="h-8"]').length).toBe(3);
    expect(document.querySelectorAll('ul[class*="lg:grid-cols-3"] li').length).toBe(3);
  });

  it('игровая поверхность ждёт доской на сетке каркаса', () => {
    
    renderWaiting(ROUTES.analysis);

    
    
    expect(document.querySelector('[data-board-skeleton]')).not.toBeNull();
    const header = document.querySelector('header');
    expect(header?.querySelector('span[class*="text-[17px]"]')).not.toBeNull();
    expect(document.querySelector('[data-shape="nav"]')).not.toBeNull();
  });

  it('выбор сессии ждёт карточкой выбора, а не доской', () => {
    
    renderWaiting(ROUTES.trainPick);

    
    expect(document.querySelector('header')).not.toBeNull();
    expect(document.querySelectorAll('div[class*="min-h-11"]').length).toBeGreaterThan(4);
    expect(document.querySelector('[data-board-skeleton]')).toBeNull();
  });

  it('курс ждёт своей страницей: возврат, шапка, видео и строки линий', () => {
    
    renderWaiting(ROUTES.course);

    
    expect(document.querySelector('div[class*="aspect-video"]')).not.toBeNull();
    expect(document.querySelectorAll('li[class*="border-border"]').length).toBeGreaterThan(2);
    expect(document.querySelector('[data-board-skeleton]')).toBeNull();
    expect(document.querySelector('div[class*="aspect-square"]')).toBeNull();
  });

  it('тема дня ждёт шапкой со счётчиком и плитками задач, а не доской', () => {
    
    renderWaiting(ROUTES.theme.replace(':themeId', 'abc'));

    
    expect(document.querySelector('div[class*="aspect-square"]')).not.toBeNull();
    expect(document.querySelector('div[class*="top-2 left-2"]')).not.toBeNull();
    expect(document.querySelector('[data-board-skeleton]')).toBeNull();
  });

  it('незнакомый адрес ждёт формой по умолчанию, а не падает', () => {
    
    renderWaiting('/unknown-address');

    
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
  });
});
