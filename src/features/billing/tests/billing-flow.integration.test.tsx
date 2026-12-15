import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BILLING_TRIAL_DAYS, BILLING_TRIAL_TOKEN } from '@/constants';
import { COMPARISON_TIERS } from '@/features/billing/utils/plan-comparison';
import { startTrial } from '@/mocks/state/billing';
import { ROUTES } from '@/routes';
import { pluralForm } from '@/lib/plural';
import { PERSONAS, type PersonaId } from '@/test/personas';
import { nestedCards } from '@/test/nested-cards';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function actionButton(name: string) {
  return screen.queryByRole('button', { name });
}


function acceptCheckoutConsents() {
  const names = [
    /принимаю условия публичной оферты/,
    /согласие на обработку персональных данных и подтверждаю/,
  ];
  for (const name of names) {
    
    const checkbox = screen.getByRole('checkbox', { name });
    if (!(checkbox as HTMLInputElement).checked) fireEvent.click(checkbox);
  }
}


async function openBilling(as: PersonaId) {
  await renderApp(ROUTES.billing, { as });
  await screen.findByText(STR.billing.currentPlan);
}


function currentPlanCard(): HTMLElement {
  const card = document.querySelector<HTMLElement>('[data-current-plan]');
  if (!card) throw new Error('Карточка текущего плана не найдена');
  return card;
}

describe('Биллинг: воронка FREE → LITE', () => {
  it('FREE видит бесплатный план и сам шаг воронки', async () => {
    
    await openBilling('free');

    
    expect(within(currentPlanCard()).getByText(STR.billing.planNames.FREE)).toBeInTheDocument();
    expect(screen.getByText(STR.billing.statusTitles.NONE)).toBeInTheDocument();
    expect(actionButton(STR.billing.startTrial)).toBeInTheDocument();
    expect(actionButton(STR.billing.confirm)).toBeNull();
  });

  it('сравнивает тарифы по карте прав: у FREE закрыто платное, свой тариф — колонкой', async () => {
    
    await openBilling('free');

    
    const table = screen.getByRole('table', { name: STR.billing.comparisonCaption });
    expect(within(table).getByText(STR.billing.planNames.PRO)).toBeInTheDocument();

    
    
    const own = within(table).getByRole('columnheader', {
      name: new RegExp(STR.billing.planNames.FREE),
    });
    expect(own).toHaveAttribute('aria-current', 'true');
    expect(own.className).toContain('bg-accent-soft');
    const lite = within(table).getByRole('columnheader', {
      name: new RegExp(STR.billing.planNames.LITE),
    });
    expect(lite).not.toHaveAttribute('aria-current');
    expect(lite.className).not.toContain('bg-accent-soft');

    
    const reviewRow = within(table).getByRole('rowheader', { name: STR.billing.features.review });
    expect(
      within(reviewRow.closest('tr') as HTMLElement).getAllByText(STR.billing.cellNo),
    ).toHaveLength(1);
    expect(
      within(reviewRow.closest('tr') as HTMLElement).getAllByText(STR.billing.cellYes),
    ).toHaveLength(2);

    
    
    const catalogRow = within(table).getByRole('rowheader', { name: STR.billing.features.catalog });
    expect(
      within(catalogRow.closest('tr') as HTMLElement).getAllByText(STR.billing.cellLimits),
    ).toHaveLength(1);

    
    
    expect(nestedCards()).toEqual([]);
  });

  it('на узком экране сравнение идёт списком по тарифам, а не таблицей', async () => {
    
    await openBilling('lite');

    
    
    const list = document.querySelector<HTMLElement>('[data-comparison-list]');
    expect(list).not.toBeNull();
    expect(list?.className).toContain('sm:hidden');
    for (const plan of COMPARISON_TIERS) {
      expect(
        within(list as HTMLElement).getAllByText(STR.billing.planNames[plan]).length,
      ).toBeGreaterThan(0);
    }
    
    expect(within(list as HTMLElement).getAllByText(STR.billing.features.review).length).toBe(
      COMPARISON_TIERS.length,
    );

    
    const mine = within(list as HTMLElement)
      .getAllByText(STR.billing.planNames.LITE)[0]
      .closest('li');
    expect(mine).toHaveAttribute('aria-current', 'true');
    expect(mine?.className).toContain('bg-accent-soft');

    
    
    expect(mine?.className).not.toMatch(/(^|\s)border(\s|$)/);
    expect(mine?.className).not.toContain('bg-surface ');
    expect(nestedCards()).toEqual([]);
  });

  it('кнопка оплаты недоступна, пока не отмечены оба согласия', async () => {
    await openBilling('free');

    const button = screen.getByRole('button', { name: STR.billing.startTrial });
    expect(button).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox', { name: /принимаю условия публичной оферты/ }));
    expect(button).toBeDisabled();

    fireEvent.click(
      screen.getByRole('checkbox', {
        name: /согласие на обработку персональных данных и подтверждаю/,
      }),
    );
    expect(button).toBeEnabled();
  });

  it('после активации показывает пробный период, а после подтверждения — активный LITE', async () => {
    
    await openBilling('free');

    
    acceptCheckoutConsents();
    fireEvent.click(screen.getByRole('button', { name: STR.billing.startTrial }));

    
    expect(await screen.findByText(STR.billing.statusTitles.TRIALING)).toBeInTheDocument();
    expect(screen.getByText(STR.billing.trialBadge)).toBeInTheDocument();
    expect(
      screen.getByText(
        `${BILLING_TRIAL_DAYS} ${pluralForm(BILLING_TRIAL_DAYS, STR.billing.trialDaysLeft)}`,
      ),
    ).toBeInTheDocument();
    expect(actionButton(STR.billing.startTrial)).toBeNull();

    
    acceptCheckoutConsents();
    fireEvent.click(screen.getByRole('button', { name: STR.billing.confirm }));

    
    expect(await screen.findByText(STR.billing.statusTitles.ACTIVE)).toBeInTheDocument();
    expect(screen.queryByText(STR.billing.trialBadge)).toBeNull();
    expect(actionButton(STR.billing.confirm)).toBeNull();
    expect(actionButton(STR.billing.startTrial)).toBeNull();
  });

  it('сразу открывает LITE: платные разделы наполняются без перезагрузки', async () => {
    
    await openBilling('free');
    expect(screen.queryAllByRole('link', { name: STR.nav.review }).length).toBeGreaterThan(0);

    
    acceptCheckoutConsents();
    fireEvent.click(screen.getByRole('button', { name: STR.billing.startTrial }));
    await screen.findByText(STR.billing.statusTitles.TRIALING);

    
    
    fireEvent.click(screen.getByRole('link', { name: STR.nav.review }));
    expect(await screen.findByText(STR.review.filters.ALL)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidAreaText)).not.toBeInTheDocument();
  });

  it('ничего не пишет на устройство: после активации хранилищ браузера пусто', async () => {
    
    await openBilling('free');

    
    acceptCheckoutConsents();
    fireEvent.click(screen.getByRole('button', { name: STR.billing.startTrial }));
    await screen.findByText(STR.billing.statusTitles.TRIALING);

    
    expect(localStorage.length).toBe(0);
  });

  it('повторный пробный период объясняется как «подписка уже оформлена»', async () => {
    
    
    startTrial(PERSONAS.free.userId, BILLING_TRIAL_TOKEN);

    
    await openBilling('free');
    acceptCheckoutConsents();
    fireEvent.click(screen.getByRole('button', { name: STR.billing.startTrial }));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.billing.errors.conflict);
    expect(screen.getByText(STR.billing.statusTitles.NONE)).toBeInTheDocument();
  });

  it('PRO видит максимальный тариф и не получает кнопок подписки', async () => {
    
    await openBilling('pro');

    
    expect(screen.getAllByText(STR.billing.proTitle).length).toBeGreaterThan(0);
    
    expect(screen.getByText(STR.billing.proLead, { exact: false })).toBeInTheDocument();
    expect(actionButton(STR.billing.startTrial)).toBeNull();
    expect(actionButton(STR.billing.confirm)).toBeNull();
    expect(screen.queryByText(STR.billing.trialBadge)).toBeNull();
  });
});
