import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Доступ по тирам: путь к подписке', () => {
  it('LITE видит CTA в меню и крупную кнопку над статистикой', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const bar = screen.getByRole('complementary');
    const action = within(bar).getByRole('link', { name: STR.access.upgradeCta });
    expect(action).toHaveAttribute('href', ROUTES.billing);
    
    expect(action).toHaveClass('[background-image:var(--premium-gradient)]');

    
    const main = screen.getByRole('main');
    const homeAction = within(main).getByRole('link', { name: STR.access.upgradeCta });
    const stats = within(main).getByRole('heading', { name: STR.home.radarTitle });
    expect(homeAction).toHaveAttribute('href', ROUTES.billing);
    expect(homeAction).toHaveClass('h-control-lg', '[background-image:var(--premium-gradient)]');
    expect(
      homeAction.compareDocumentPosition(stats) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    
    expect(screen.getAllByRole('link', { name: STR.access.upgradeCta })).toHaveLength(2);
  });

  it('PRO CTA не видит: улучшать нечего', async () => {
    
    await renderApp(ROUTES.home, { as: 'pro' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    expect(screen.queryByRole('link', { name: STR.access.upgradeCta })).toBeNull();
  });

  it('FREE видит тот же путь, а профиль держит свою дверь к тарифам', async () => {
    
    await renderApp(ROUTES.profile, { as: 'free' });
    await screen.findByText(STR.profile.title);

    
    const bar = screen.getByRole('complementary');
    expect(within(bar).getByRole('link', { name: STR.access.upgradeCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.getByRole('link', { name: STR.profile.planCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });
});
