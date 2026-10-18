import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Главная и аккаунт: структура и действия', () => {
  it('онбординг: у каждой секции формы есть доступное имя', async () => {
    
    await renderApp(ROUTES.onboardingFree);

    
    
    const regions = await screen.findAllByRole('region');
    
    expect(regions).toHaveLength(2);
    for (const region of regions) {
      expect(region).toHaveAccessibleName();
    }
    expect(
      screen.getByRole('heading', { level: 2, name: STR.onboarding.ratingTitle }),
    ).toBeInTheDocument();
  });

  it('профиль: карточки — заголовки второго уровня, а не безымянные блоки', async () => {
    
    await renderApp(ROUTES.profile);

    
    const headings = await screen.findAllByRole('heading', { level: 2 });
    expect(headings.map((heading) => heading.textContent)).toEqual(
      expect.arrayContaining([
        STR.profile.identityTitle,
        STR.profile.planTitle,
        STR.profile.settingsTitle,
        STR.profile.ratingTitle,
      ]),
    );
  });

  it('тарифы: статус плана — live-регион', async () => {
    
    await renderApp(ROUTES.billing);

    
    const status = await screen.findByText(new RegExp(STR.billing.statusTitles.ACTIVE));
    expect(status.closest('[role="status"]')).not.toBeNull();
  });

  it('тарифы: у PRO сравнение на месте, акцент стоит на колонке PRO', async () => {
    
    await renderApp(ROUTES.billing, { as: 'pro' });

    
    
    await screen.findByText(STR.billing.proTitle);
    const table = screen.getByRole('table', { name: STR.billing.comparisonCaption });
    const proColumn = within(table).getByRole('columnheader', {
      name: new RegExp(STR.billing.planNames.PRO),
    });
    expect(proColumn).toHaveAttribute('aria-current', 'true');
    expect(proColumn.className).toContain('bg-accent-soft');

    
    const liteColumn = within(table).getByRole('columnheader', {
      name: new RegExp(STR.billing.planNames.LITE),
    });
    expect(liteColumn.className).not.toContain('bg-accent-soft');
  });

  it('настройки: разделы — заголовки второго уровня, настройки — их ряды', async () => {
    
    await renderApp(ROUTES.settings);

    
    
    expect(
      await screen.findByRole('heading', { level: 2, name: STR.settings.sections.board }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: STR.settings.sections.moves }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: STR.settings.sections.device }),
    ).toBeInTheDocument();

    
    
    expect(
      screen.queryByRole('heading', { name: STR.settings.themeTitle }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(STR.settings.themeTitle)).toBeInTheDocument();
  });
});
