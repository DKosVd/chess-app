import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';
import { HTTP_STATUS } from '@/constants';
import { canAccess } from '@/features/access/utils/access';
import { PLAN_COMPARISON } from '@/features/billing/utils/plan-comparison';
import { useProfileStore } from '@/features/profile/hooks/profile-store';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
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
  await screen.findByRole('heading', { level: 1, name: STR.nav.home });
}

describe('Доступ по тирам: навигация', () => {
  it('меню не помечает закрытое: FREE видит обычное оглавление', async () => {
    
    await openHome('free');

    
    
    const review = screen.getByRole('link', { name: STR.nav.review });
    expect(review).toHaveAttribute('href', ROUTES.review);
    expect(review.querySelector('[data-locked="nav-item"]')).toBeNull();

    
    expect(menuLinkCount(STR.nav.billing)).toBe(0);

    
    
    const group = screen.getByRole('button', { name: STR.nav.trainingRoom });
    expect(group).toHaveAttribute('aria-expanded', 'false');
    expect(menuLinkCount(STR.nav.trainDrills)).toBe(0);
    await userEvent.click(group);
    expect(group).toHaveAttribute('aria-expanded', 'true');
    for (const child of [
      STR.nav.trainDrills,
      STR.nav.trainMasterMoves,
      STR.nav.trainPuzzles,
      STR.nav.challenge,
    ]) {
      expect(linkCount(child)).toBeGreaterThan(0);
    }
    
    const masterMoves = within(screen.getByRole('complementary')).getByRole('link', {
      name: STR.nav.trainMasterMoves,
    });
    expect(masterMoves).toHaveAttribute('href', ROUTES.trainMasterMoves);
    
    const challenge = within(screen.getByRole('complementary')).getByRole('link', {
      name: STR.nav.challenge,
    });
    expect(challenge).toHaveAttribute('href', ROUTES.challenge);
    expect(challenge.title).toBe('');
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

  it('LITE видит ревью и подпункт «Челлендж» в тренинг-руме', async () => {
    
    await openHome('lite');

    
    expect(linkCount(STR.nav.review)).toBeGreaterThan(0);

    
    expect(menuLinkCount(STR.nav.challenge)).toBe(0);
    await userEvent.click(screen.getByRole('button', { name: STR.nav.trainingRoom }));
    expect(menuLinkCount(STR.nav.challenge)).toBeGreaterThan(0);
  });

  it('старый адрес челленджа уводит в тренинг-рум, а не в 404', async () => {
    
    await renderApp(ROUTES.challengeLegacy, { as: 'lite' });

    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.challenge));
    
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('«Тарифы» не в меню: путь к подписке — из профиля', async () => {
    
    const user = userEvent.setup();
    await openHome('lite');

    
    expect(menuLinkCount(STR.nav.billing)).toBe(0);

    
    
    await user.click(
      within(screen.getByRole('complementary')).getByRole('link', {
        name: STR.shell.profile,
      }),
    );

    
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

describe('Доступ по тирам: закрытое содержимое не грузится', () => {
  
  const CLOSED_SURFACES = [
    { name: 'ревью', route: ROUTES.review, path: '/review' },
    { name: 'челлендж', route: ROUTES.challenge, path: '/challenge' },
  ] as const;

  for (const { name, route, path } of CLOSED_SURFACES) {
    it(`FREE на «${name}»: плашка вместо содержимого и ни одного запроса к фиче`, async () => {
      
      const requests = watchRequests([path]);

      
      const view = await renderApp(route, { as: 'free' });

      
      expect(await screen.findByText(STR.access.paidAreaText)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
        'href',
        ROUTES.billing,
      );
      
      for (const row of PLAN_COMPARISON) {
        const promised = canAccess('LITE', row.feature) && !canAccess('FREE', row.feature);
        expect(screen.queryByText(row.label) !== null).toBe(promised);
      }

      
      expect(requests.seen).toEqual([]);
      requests.stop();
      view.unmount();
    });
  }

  it('LITE видит содержимое ревью: очередь, фильтры и старт на месте', async () => {
    
    await renderApp(ROUTES.review, { as: 'lite' });

    
    expect(await screen.findByText(STR.review.filters.ALL)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidAreaText)).not.toBeInTheDocument();
  });

  it('LITE и PRO видят интро прогона: старт на месте, плашки нет', async () => {
    for (const as of ['lite', 'pro'] as const) {
      
      const view = await renderApp(ROUTES.challenge, { as });
      await screen.findByRole('button', { name: new RegExp(STR.challenge.start) });

      
      expect(screen.getByText(STR.challenge.startPrice)).toBeInTheDocument();
      expect(screen.queryByText(STR.access.paidAreaText)).not.toBeInTheDocument();
      view.unmount();
    }
  });

  it('гостя платный раздел отправляет на вход, а не показывает плашку', async () => {
    
    await renderApp(ROUTES.review, { as: null });

    
    expect(await screen.findByText(STR.auth.loginTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidAreaText)).not.toBeInTheDocument();
  });

  it('после активации LITE раздел открывается без перезагрузки', async () => {
    
    const requests = watchRequests(['/challenge']);
    await renderApp(ROUTES.challenge, { as: 'free' });
    expect(await screen.findByText(STR.access.paidAreaText)).toBeInTheDocument();
    expect(requests.seen).toEqual([]);

    
    useProfileStore.getState().setTier('LITE');

    
    await userEvent.click(
      await screen.findByRole('button', { name: new RegExp(STR.challenge.start) }),
    );
    expect(await screen.findByRole('group', { name: STR.board.boardAria })).toBeInTheDocument();
    expect(screen.queryByText(STR.access.paidAreaText)).not.toBeInTheDocument();
    requests.stop();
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

    
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: STR.nav.home })).toBeInTheDocument(),
    );
    expect(linkCount(STR.nav.review)).toBeGreaterThan(0);
  });
});

describe('Оглавление: бейджи ожидающего действия', () => {
  
  function navRow(label: string): HTMLElement {
    return screen.getAllByRole('link', { name: label })[0]!;
  }

  it('бейдж стоит только у пункта, где ждёт работа', async () => {
    
    
    await openHome('lite');

    
    await waitFor(() => expect(navRow(STR.nav.review)).toHaveTextContent('3'));

    
    
    
    expect(navRow(STR.nav.stats).textContent).toBe(STR.nav.stats);
    expect(navRow(STR.nav.home).textContent).toBe(STR.nav.home);
  });

  it('доступное имя пункта остаётся названием раздела', async () => {
    
    await openHome('lite');
    await waitFor(() => expect(navRow(STR.nav.review)).toHaveTextContent('3'));

    
    
    const row = navRow(STR.nav.review);
    expect(row).toHaveAccessibleName(STR.nav.review);
    expect(screen.getByRole('link', { name: STR.nav.review })).toBe(row);
  });
});
