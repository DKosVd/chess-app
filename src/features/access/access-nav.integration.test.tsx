import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';




function navLinks(label: string): number {
  return screen.queryAllByRole('link', { name: label }).length;
}


async function openHome(as: 'free' | 'lite') {
  await renderApp(ROUTES.home, { as });
  await screen.findByText(STR.home.title);
}

describe('Доступ по тирам: навигация', () => {
  it('FREE видит базовые пункты, но не платные', async () => {
    
    await openHome('free');

    
    expect(navLinks(STR.nav.review)).toBe(0);
    expect(navLinks(STR.nav.challenge)).toBe(0);
    
    expect(navLinks(STR.nav.billing)).toBeGreaterThan(0);
    
    for (const base of [STR.nav.trainingRoom, STR.nav.analysis, STR.nav.catalog, STR.nav.stats]) {
      expect(navLinks(base)).toBeGreaterThan(0);
    }
  });

  it('LITE видит ревью и челлендж', async () => {
    
    await openHome('lite');

    
    expect(navLinks(STR.nav.review)).toBeGreaterThan(0);
    expect(navLinks(STR.nav.challenge)).toBeGreaterThan(0);
    expect(navLinks(STR.nav.billing)).toBeGreaterThan(0);
  });

  it('у гостя меню нет вовсе', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByText(STR.auth.loginTitle);

    
    expect(navLinks(STR.nav.trainingRoom)).toBe(0);
    expect(navLinks(STR.nav.review)).toBe(0);
    expect(navLinks(STR.nav.billing)).toBe(0);
    expect(navLinks(STR.nav.login)).toBeGreaterThan(0);
  });

  it('пока тир неизвестен, меню пустое', async () => {
    
    server.use(
      http.get('/api/v1/profile', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await openHome('lite');

    
    expect(navLinks(STR.nav.review)).toBe(0);
    expect(navLinks(STR.nav.challenge)).toBe(0);
    
    expect(screen.getByText(STR.home.title)).toBeInTheDocument();
  });
});

describe('Доступ по тирам: мягкий гейт', () => {
  it('FREE открывает ревью по прямой ссылке и видит путь к тарифу', async () => {
    
    await renderApp(ROUTES.review, { as: 'free' });

    
    expect(await screen.findByText(STR.review.liteGateTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.review.liteGateCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    
    expect(screen.queryAllByRole('link', { name: STR.review.openTask })).toHaveLength(0);
  });

  it('FREE открывает челлендж и тоже видит гейт', async () => {
    
    await renderApp(ROUTES.challenge, { as: 'free' });

    
    expect(await screen.findByText(STR.challenge.liteGateTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.challenge.liteGateCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });

  it('гейта нет, когда тир открывает фичу', async () => {
    
    await renderApp(ROUTES.review, { as: 'lite' });

    
    expect(
      (await screen.findAllByRole('link', { name: STR.review.openTask })).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText(STR.review.liteGateTitle)).not.toBeInTheDocument();
  });
});
