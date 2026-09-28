import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Router } from 'wouter';
import { RouteSkeleton } from '@/components/route-skeleton';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function renderWaiting(path: string) {
  window.history.pushState({}, '', path);
  return render(
    <Router>
      <RouteSkeleton />
    </Router>,
  );
}


function withClass(token: string): Element[] {
  return [...document.querySelectorAll(`div[class*="${token}"]`)];
}

describe('Ожидание: первый экран, а не средняя страница', () => {
  it('хаб дриллов ждёт карточкой с четырьмя режимами', () => {
    
    renderWaiting(ROUTES.trainDrills);

    
    expect(
      document.querySelectorAll('ul[class*="repeat(auto-fill,minmax(15rem,1fr))"]').length,
    ).toBe(1);
    expect(withClass('gap-3').length).toBeGreaterThan(0);
    expect(document.querySelector('header')).toBeNull();
  });

  it('настройка дрилла ждёт абзацами «что/как/зачем» и карточкой запуска', () => {
    
    renderWaiting(ROUTES.drillKind.replace(':kind', 'intuition'));

    
    expect(document.querySelectorAll('dl dt').length).toBe(3);
    expect(withClass('max-w-2xl').length).toBeGreaterThan(0);
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
  });

  it('пазлы ждут рейтингом, витринами углов и мотивами с поиском', () => {
    
    renderWaiting(ROUTES.trainPuzzles);

    
    expect(withClass('max-w-lg').length).toBe(1);
    expect(withClass('h-14').length).toBe(2);
    expect(withClass('h-9').length).toBe(1);
  });

  it('площадка ждёт лестницей боссов, а не витриной карточек', () => {
    
    renderWaiting(ROUTES.playground);

    
    expect(withClass('size-20').length).toBe(5);
    expect(withClass('bg-surface-2').length).toBeGreaterThanOrEqual(5);
    expect(document.querySelector('header')).not.toBeNull();
  });

  it('тарифы ждут парой карточек: план слева, что даёт LITE справа', () => {
    
    renderWaiting(ROUTES.billing);

    
    expect(withClass('lg:grid-cols-[minmax(0,1fr)_300px]').length).toBe(1);
    expect(withClass('border-dashed').length).toBe(1);
  });

  it('профиль ждёт пятью карточками со строкой аккаунта и переключателями тем', () => {
    
    renderWaiting(ROUTES.profile);

    
    expect(withClass('max-w-3xl').length).toBeGreaterThan(0);
    expect(withClass('lg:grid-cols-2').length).toBe(1);
    expect(document.querySelectorAll('div[class*="rounded-full"]').length).toBeGreaterThan(1);
  });

  it('вход ждёт карточкой с двумя полями, регистрация — с тремя', () => {
    
    const login = renderWaiting(ROUTES.login);
    const loginFields = withClass('h-10').length;
    login.unmount();

    renderWaiting(ROUTES.register);
    const registerFields = withClass('h-10').length;

    
    expect(loginFields).toBe(3);
    expect(registerFields).toBe(4);
    expect(withClass('max-w-sm').length).toBeGreaterThan(0);
    expect(document.querySelector('header')).toBeNull();
  });

  it('онбординг ждёт своей шапкой, карточкой с четырьмя разделами и «пропустить»', () => {
    
    renderWaiting(ROUTES.onboardingFree);

    
    expect(withClass('max-w-2xl').length).toBeGreaterThan(0);
    expect(withClass('sm:p-8').length).toBe(1);
    expect(withClass('h-11').length).toBeGreaterThan(0);
    expect(document.querySelectorAll('section').length).toBeGreaterThanOrEqual(4);
  });
});
