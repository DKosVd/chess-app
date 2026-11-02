import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Доступ по тирам: путь к подписке', () => {
  it('LITE видит CTA в верхней полосе и на главной — коротким текстом и заметной кнопкой', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    const bar = screen.getByRole('banner', { name: STR.shell.topBar });
    expect(within(bar).getByRole('link', { name: STR.access.upgradeCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );

    
    const main = screen.getByRole('main');
    const card = within(main).getByText(STR.access.plansTitle).parentElement;
    expect(card).toHaveTextContent(STR.access.plansText);
    const action = within(main).getByRole('link', { name: STR.access.upgradeCta });
    expect(action).toHaveAttribute('href', ROUTES.billing);
    
    expect(action).toHaveClass('bg-accent');
  });

  it('PRO CTA не видит: улучшать нечего', async () => {
    
    await renderApp(ROUTES.home, { as: 'pro' });
    await screen.findByText(new RegExp(STR.home.title, 'i'));

    
    
    expect(screen.queryByText(STR.access.upgradeCta)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.access.plansTitle)).not.toBeInTheDocument();
  });

  it('FREE видит тот же путь, а профиль держит свою дверь к тарифам', async () => {
    
    await renderApp(ROUTES.profile, { as: 'free' });
    await screen.findByText(STR.profile.title);

    
    const bar = screen.getByRole('banner', { name: STR.shell.topBar });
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
