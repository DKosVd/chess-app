import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function page(): HTMLElement {
  return screen.getByRole('main');
}


function metric(label: string): HTMLElement {
  const caption = within(page()).getByText(label);
  const figure = caption.parentElement;
  if (!figure) throw new Error(`Метрика «${label}» не найдена`);
  return figure;
}

describe('Профиль: страница', () => {
  it('открывается из меню и показывает, кто вошёл, и его тариф', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.title);

    
    await user.click(screen.getByRole('link', { name: STR.shell.profile }));

    
    expect(await screen.findByRole('heading', { name: STR.profile.title })).toBeInTheDocument();
    expect(within(page()).getByText(PERSONAS.lite.displayName)).toBeInTheDocument();
    expect(within(page()).getByText(PERSONAS.lite.email)).toBeInTheDocument();
    expect(within(page()).getByText(STR.billing.planNames.LITE)).toBeInTheDocument();
  });

  it('показывает метрики рейтинга и пути к тарифам и настройкам', async () => {
    
    await renderApp(ROUTES.profile, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.profile.title });

    
    
    
    
    await waitFor(() => expect(metric(STR.profile.labels.rating)).toHaveTextContent('1500'));
    expect(metric(STR.profile.ratedPositions.many)).toHaveTextContent('12');
    expect(within(page()).getByText(STR.profile.groupNone)).toBeInTheDocument();

    
    expect(within(page()).getByRole('link', { name: STR.profile.planCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(within(page()).getByRole('link', { name: STR.profile.settingsCta })).toHaveAttribute(
      'href',
      ROUTES.settings,
    );
  });

  it('открыта и бесплатному тиру: это не платный раздел', async () => {
    
    await renderApp(ROUTES.profile, { as: 'free' });

    
    expect(await screen.findByRole('heading', { name: STR.profile.title })).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidGateTitle)).toBeNull();
    expect(within(page()).getByText(STR.billing.planNames.FREE)).toBeInTheDocument();
  });

  it('выход из профиля возвращает гостя', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.profile, { as: 'lite' });
    await screen.findByRole('heading', { name: STR.profile.title });

    
    await user.click(within(page()).getByRole('button', { name: STR.nav.logout }));

    
    expect(await screen.findByText(STR.auth.loginTitle)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: STR.shell.profile })).toBeNull();
  });
});
