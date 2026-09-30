import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { canAccess } from '@/features/access/access';
import { PLAN_COMPARISON } from '@/features/billing/plan-comparison';
import { useProfileStore } from '@/features/profile/profile-store';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';




function linkCount(name: string): number {
  return screen.queryAllByRole('link', { name }).length;
}


function menuLinkCount(name: string): number {
  return within(screen.getByRole('complementary')).queryAllByRole('link', { name }).length;
}


async function openHome(as: 'free' | 'lite' | 'pro') {
  await renderApp(ROUTES.home, { as });
  await screen.findByText(STR.home.title);
}

describe('Доступ по тирам: навигация', () => {
  it('FREE видит всё оглавление, а платные пункты помечены замком', async () => {
    
    await openHome('free');

    
    
    const review = screen.getByRole('link', {
      name: `${STR.nav.review} — ${STR.access.lockedNav}`,
    });
    expect(review).toHaveAttribute('href', ROUTES.review);
    expect(review.querySelector('[data-locked="nav-item"]')).not.toBeNull();

    
    expect(menuLinkCount(STR.nav.billing)).toBe(0);
    
    for (const base of [STR.nav.analysis, STR.nav.catalog, STR.nav.stats]) {
      const link = screen.getByRole('link', { name: base });
      expect(link.querySelector('[data-locked="nav-item"]')).toBeNull();
    }

    
    
    const group = screen.getByRole('button', { name: STR.nav.trainingRoom });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    expect(menuLinkCount(STR.nav.trainDrills)).toBe(0);
    await userEvent.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'true');
    for (const child of [STR.nav.trainDrills, STR.nav.trainPuzzles]) {
      expect(linkCount(child)).toBeGreaterThan(0);
    }
    
    expect(
      screen.getByRole('link', { name: `${STR.nav.challenge} — ${STR.access.lockedNav}` }),
    ).toHaveAttribute('href', ROUTES.challenge);
  });

  it('адрес раздела без страницы уводит в первый подраздел, а не в пустоту', async () => {
    
    await renderApp(ROUTES.trainingRoom);

    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.trainDrills));
    expect(await screen.findByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();
  });

  it('удалённый адрес выбора сессии уводит в подраздел, а не в 404', async () => {
    
    await renderApp(ROUTES.trainPickLegacy);

    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.trainDrills));
    expect(await screen.findByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();
  });

  it('LITE видит ревью и подпункт «Челлендж» в тренинг-руме без замков', async () => {
    
    await openHome('lite');

    
    
    expect(linkCount(STR.nav.review)).toBeGreaterThan(0);
    expect(linkCount(`${STR.nav.review} — ${STR.access.lockedNav}`)).toBe(0);

    
    expect(menuLinkCount(STR.nav.challenge)).toBe(0);
    await userEvent.click(screen.getByRole('button', { name: STR.nav.trainingRoom }));
    expect(menuLinkCount(STR.nav.challenge)).toBeGreaterThan(0);
  });

  it('старый адрес челленджа уводит в тренинг-рум, а не в 404', async () => {
    
    await renderApp(ROUTES.challengeLegacy, { as: 'lite' });

    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.challenge));
    expect(await screen.findByText(STR.challenge.lead)).toBeInTheDocument();
  });

  it('«Тарифы» не в меню: путь к подписке — из профиля', async () => {
    
    const user = userEvent.setup();
    await openHome('lite');

    
    expect(menuLinkCount(STR.nav.billing)).toBe(0);

    
    await user.click(screen.getByRole('link', { name: STR.shell.profile }));

    
    expect(await screen.findByRole('link', { name: STR.profile.planCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });

  it('у гостя меню нет вовсе', async () => {
    
    await renderApp(ROUTES.login, { as: null });
    await screen.findByText(STR.auth.loginTitle);

    
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(linkCount(STR.nav.trainingRoom)).toBe(0);
    expect(linkCount(STR.nav.review)).toBe(0);
    expect(linkCount(STR.profile.planCta)).toBe(0);

    
    expect(screen.getByRole('button', { name: STR.auth.loginSubmit })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.auth.toRegister })).toBeInTheDocument();
  });
});

describe('Доступ по тирам: мягкий гейт на действии', () => {
  it('FREE на /review видит очередь, а старт пересмотра упирается в тарифы', async () => {
    
    await renderApp(ROUTES.review, { as: 'free' });

    
    expect(await screen.findByText(STR.review.filters.ALL)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();

    
    const start = await screen.findByRole('button', { name: new RegExp(STR.review.startReview) });
    await userEvent.click(start);

    
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    
    for (const row of PLAN_COMPARISON) {
      const promised = canAccess('LITE', row.feature) && !canAccess('FREE', row.feature);
      expect(screen.queryByText(row.label) !== null).toBe(promised);
    }
  });

  it('FREE на /challenge видит интро сета, а «Начать челлендж» ведёт к тарифам', async () => {
    
    await renderApp(ROUTES.challenge, { as: 'free' });

    
    
    expect(await screen.findByText(STR.access.lockedAction)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();

    
    await userEvent.click(screen.getByRole('button', { name: new RegExp(STR.challenge.start) }));

    
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: STR.board.boardAria })).not.toBeInTheDocument();
  });

  it('LITE и PRO проходят в прогон: слоя нет', async () => {
    for (const as of ['lite', 'pro'] as const) {
      
      const view = await renderApp(ROUTES.challenge, { as });
      await screen.findByRole('button', { name: new RegExp(STR.challenge.start) });

      
      expect(screen.getByText(STR.challenge.startPrice)).toBeInTheDocument();
      expect(screen.queryByText(STR.access.lockedAction)).not.toBeInTheDocument();
      view.unmount();
    }
  });

  it('гостя платный раздел отправляет на вход, а не показывает слой', async () => {
    
    await renderApp(ROUTES.review, { as: null });

    
    expect(await screen.findByText(STR.auth.loginTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
  });

  it('после активации LITE старт работает без перезагрузки', async () => {
    
    await renderApp(ROUTES.challenge, { as: 'free' });
    await userEvent.click(
      await screen.findByRole('button', { name: new RegExp(STR.challenge.start) }),
    );
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();

    
    await userEvent.click(screen.getByRole('button', { name: STR.access.paidGateClose }));
    useProfileStore.getState().setTier('LITE');

    
    
    await userEvent.click(screen.getByRole('button', { name: new RegExp(STR.challenge.start) }));
    expect(await screen.findByRole('group', { name: STR.board.boardAria })).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
  });

  it('слой закрывается отказом и Escape, возвращая страницу', async () => {
    
    await renderApp(ROUTES.challenge, { as: 'free' });
    await userEvent.click(
      await screen.findByRole('button', { name: new RegExp(STR.challenge.start) }),
    );
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();

    
    await userEvent.click(screen.getByRole('button', { name: STR.access.paidGateClose }));
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: new RegExp(STR.challenge.start) })).toBeEnabled();
    
    
    expect(document.querySelector('div[aria-hidden="true"]')).toBeNull();

    
    await userEvent.click(screen.getByRole('button', { name: new RegExp(STR.challenge.start) }));
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
  });
});

describe('Доступ по тирам: профиль не ответил', () => {
  afterEach(() => {
    server.resetHandlers();
  });

  it('это «не смогли узнать»: экран ошибки с повтором, без замка и без меню', async () => {
    
    server.use(
      http.get('/api/v1/profile', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(await screen.findByText(STR.access.errorTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
    expect(linkCount(STR.nav.review)).toBe(0);

    
    server.resetHandlers();
    await userEvent.click(screen.getByRole('button', { name: STR.access.errorCta }));

    
    await waitFor(() => expect(screen.getByText(STR.home.title)).toBeInTheDocument());
    expect(linkCount(STR.nav.review)).toBeGreaterThan(0);
  });
});

describe('Оглавление: бейджи ожидающего действия', () => {
  
  function navRow(label: string): HTMLElement {
    return screen.getAllByRole('link', { name: label })[0]!;
  }

  it('бейдж стоит только у пункта, где ждёт работа', async () => {
    
    await openHome('lite');

    
    await waitFor(() => expect(navRow(STR.nav.review)).toHaveTextContent('2'));

    
    
    
    expect(navRow(STR.nav.stats).textContent).toBe(STR.nav.stats);
    expect(navRow(STR.nav.home).textContent).toBe(STR.nav.home);
  });

  it('доступное имя пункта остаётся названием раздела', async () => {
    
    await openHome('lite');
    await waitFor(() => expect(navRow(STR.nav.review)).toHaveTextContent('2'));

    
    
    const row = navRow(STR.nav.review);
    expect(row).toHaveAccessibleName(STR.nav.review);
    expect(screen.getByRole('link', { name: STR.nav.review })).toBe(row);
  });
});
