import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { PAID_BENEFITS } from '@/features/access/utils/paid-benefits';


describe('Доступ по тирам: путь к подписке', () => {
  it('LITE видит CTA в меню и на главной — со списком выгод', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);

    
    const menu = screen.getByRole('complementary');
    expect(within(menu).getByRole('link', { name: STR.access.upgradeCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );

    
    const main = screen.getByRole('main');
    const card = within(main).getByText(STR.access.plansTitle).parentElement;
    expect(card).toHaveTextContent(PAID_BENEFITS[0]);
    expect(within(main).getByRole('link', { name: STR.access.upgradeCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });

  it('PRO CTA не видит: улучшать нечего', async () => {
    
    await renderApp(ROUTES.home, { as: 'pro' });
    await screen.findByText(STR.home.title);

    
    
    expect(screen.queryByText(STR.access.upgradeCta)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.access.plansTitle)).not.toBeInTheDocument();
  });

  it('FREE видит тот же путь, а профиль держит свою дверь к тарифам', async () => {
    
    await renderApp(ROUTES.profile, { as: 'free' });
    await screen.findByText(STR.profile.title);

    
    const menu = screen.getByRole('complementary');
    expect(within(menu).getByRole('link', { name: STR.access.upgradeCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.getByRole('link', { name: STR.profile.planCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });
});
