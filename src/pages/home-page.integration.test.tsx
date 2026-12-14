import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import { fill } from '@/features/gamification/utils/format';
import { planTaskHref } from '@/features/plan/constants';
import { getDailyPlan } from '@/mocks/state/plan';
import { getGamification } from '@/mocks/state/gamification';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


function stubPlan(plan: DailyPlan) {
  server.use(http.get('/api/v1/plans/daily', () => HttpResponse.json(plan)));
}


function closedPlan(): DailyPlan {
  const plan = getDailyPlan(PERSONAS.lite.userId);
  const blocks = plan.blocks ?? [];
  return {
    ...plan,
    done: plan.plannedCount,
    progressPercent: 100,
    completedPositionIds: blocks.flatMap((block) => block.positionIds ?? []),
    blocks: blocks.map((block) => ({
      ...block,
      done: block.coreCount,
      completedPositionIds: block.positionIds ?? [],
    })),
  };
}

describe('Главная: три части экрана', () => {
  it('страница названа для скринридера и состоит из трёх колонок', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('group', { name: STR.home.planPathAria });

    
    expect(screen.getByRole('heading', { level: 1, name: STR.nav.home })).toBeInTheDocument();
    const day = document.querySelector('[data-home-day]');
    const today = document.querySelector('[data-home-today]');
    expect(day).not.toBeNull();
    expect(today).not.toBeNull();
    expect(day!.compareDocumentPosition(today!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    
    expect(document.querySelector('[data-home-aside]')).toBeNull();
  });

  it('дорожка ведёт в задачи дня и подписывает старт', async () => {
    
    const block = getDailyPlan(PERSONAS.lite.userId).blocks?.[0];
    const first = block?.positions?.find(
      (position) => !(block.completedPositionIds ?? []).includes(position.id),
    );
    expect(first).toBeDefined();

    
    await renderApp(ROUTES.home, { as: 'lite' });
    const map = await screen.findByRole('group', { name: STR.home.planPathAria });

    
    const nodes = Array.from(map.querySelectorAll('a[data-plan-node]'));
    expect(nodes.length).toBeGreaterThan(1);
    expect(nodes.map((node) => node.getAttribute('href'))).toContain(planTaskHref(first!.id));

    
    const topics = (getDailyPlan(PERSONAS.lite.userId).blocks ?? []).filter(
      (item) => (item.positions ?? []).length > 0,
    );
    expect(map.querySelectorAll('[data-plan-flag]')).toHaveLength(topics.length);
    expect(map.querySelectorAll('[data-plan-knight]')).toHaveLength(topics.length);
    expect(map.querySelectorAll('img[src="/otter.png"]')).toHaveLength(0);
    expect(map.querySelectorAll('img[src^="/home/knight-"]').length).toBeGreaterThan(0);
  });

  it('плитки маршрута — объёмные блоки макета: грань и затухание под ней', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    const map = await screen.findByRole('group', { name: STR.home.planPathAria });

    
    
    const nodes = Array.from(map.querySelectorAll('a[data-plan-node]'));
    for (const node of nodes) {
      expect(node.querySelector('svg[data-slab-face]')).not.toBeNull();
      expect(node.querySelector('[data-slab-fade]')).not.toBeNull();
    }
  });

  it('в закрытом дне узлы помечены пройденными', async () => {
    
    stubPlan(closedPlan());

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(
      await screen.findAllByRole('link', { name: new RegExp(STR.home.planPathDone) }),
    ).not.toHaveLength(0);

    
    
    const map = screen.getByRole('group', { name: STR.home.planPathAria });
    const line = map.querySelector<SVGElement>('[data-plan-progress-line]');
    const tile = map.querySelector<HTMLElement>('a[data-plan-node]');
    expect(line).not.toBeNull();
    expect(tile).not.toBeNull();
    expect(line!.compareDocumentPosition(tile!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('герой маршрута — с пилюлей «Задача дня» под каждым конём', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    const map = await screen.findByRole('group', { name: STR.home.planPathAria });

    
    const knights = Array.from(map.querySelectorAll<HTMLElement>('[data-plan-knight]'));
    expect(knights.length).toBeGreaterThan(1);
    for (const knight of knights) {
      expect(within(knight).getByRole('link', { name: STR.home.dayTaskCta })).toBeInTheDocument();
    }
  });

  it('серия и задания дня — в правой колонке', async () => {
    
    const gamification = getGamification(PERSONAS.lite.userId);

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const today = document.querySelector<HTMLElement>('[data-home-today]')!;
    await within(today).findByText(STR.gamification.day.title);
    expect(within(today).getByRole('link', { name: STR.home.streakDetails })).toHaveAttribute(
      'href',
      ROUTES.stats,
    );
    const hero = today.querySelector<HTMLElement>('[data-streak-hero]');
    expect(hero).not.toBeNull();
    expect(within(hero as HTMLElement).getAllByRole('listitem')).toHaveLength(7);

    
    expect(document.querySelector('[data-level-card]')).toBeNull();

    
    expect(within(today).getByText(STR.gamification.day.subtitle)).toBeInTheDocument();
    const quests = today.querySelector<HTMLElement>('[data-day-quests]')!;
    const rows = quests.querySelectorAll(
      'ul[aria-label="' + STR.gamification.day.pointsAria + '"] > li',
    );
    expect(rows.length).toBeGreaterThan(0);
    const first = gamification.day.items[0]!;
    expect(rows[0]!.textContent).toContain(
      fill(STR.gamification.day.weight, { weight: first.weight }),
    );
    expect(rows[0]!.querySelectorAll('span.h-2')).toHaveLength(5);
  });

  it('тариф, тренировка и каталог — карточками в правой колонке', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.gamification.day.title);

    
    const today = document.querySelector<HTMLElement>('[data-home-today]')!;
    expect(within(today).getByText(STR.home.proBannerTitle)).toBeInTheDocument();
    expect(within(today).getByRole('link', { name: STR.home.proBannerCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );

    
    const quick = today.querySelector<HTMLElement>('[data-home-quick]')!;
    const training = within(quick).getByRole('link', { name: new RegExp(STR.nav.trainingRoom) });
    expect(training).toHaveAttribute('href', ROUTES.trainDrills);
    expect(training).toHaveTextContent(STR.home.trainingLead);
    expect(within(quick).getByRole('link', { name: new RegExp(STR.nav.catalog) })).toHaveAttribute(
      'href',
      ROUTES.catalog,
    );
    
    
    expect(screen.queryByText(STR.catalog.hubCoursesHint)).toBeNull();
  });

  it('уровень раскрывается по наведению на `lvl` в верхней полосе', async () => {
    
    const gamification = getGamification(PERSONAS.lite.userId);
    const user = userEvent.setup();

    
    await renderApp(ROUTES.home, { as: 'lite' });
    const trigger = await screen.findByRole('button', { name: /Уровень: 10/ });
    await user.hover(trigger);

    
    const levelCard = (await waitFor(() => {
      const node = document.querySelector('[data-level-card]');
      if (!node) throw new Error('карточки уровня нет');
      return node as HTMLElement;
    })) as HTMLElement;
    expect(
      within(levelCard).getByRole('heading', {
        name: STR.home.levelOf.replace('{level}', String(gamification.profile.level)),
      }),
    ).toBeInTheDocument();
    expect(levelCard.querySelectorAll('[data-level-step]')).toHaveLength(5);
    expect(levelCard.querySelectorAll('[data-level-current]')).toHaveLength(1);
    expect(
      within(levelCard).getByRole('progressbar', { name: STR.home.levelXpAria }),
    ).toBeInTheDocument();
    expect(
      within(levelCard).getByText(
        fill(STR.home.levelXpOf, {
          xp: gamification.profile.levelXp,
          next: gamification.profile.levelXpToNext ?? gamification.profile.levelXp,
        }),
      ),
    ).toBeInTheDocument();
  });

  it('липнет блок заданий и переходов, а серия и баннер едут с содержимым', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.gamification.day.title);

    
    const sticky = document.querySelector<HTMLElement>('[data-home-sticky]');
    expect(sticky).not.toBeNull();
    expect(sticky).toHaveClass('lg:sticky', 'lg:top-5');
    expect(sticky!.querySelector('[data-day-quests]')).not.toBeNull();
    expect(sticky!.querySelector('[data-home-quick]')).not.toBeNull();

    
    expect(sticky!.querySelector('[data-streak-hero]')).toBeNull();
    expect(sticky!.querySelector('[data-pro-banner]')).toBeNull();
  });

  it('PRO не видит баннер о PRO', async () => {
    
    await renderApp(ROUTES.home, { as: 'pro' });

    
    await screen.findByText(STR.gamification.day.title);
    expect(screen.queryByText(STR.home.proBannerTitle)).toBeNull();
  });

  it('FREE после триала видит мягкую плашку и не запрашивает план', async () => {
    
    vi.stubEnv('VITE_MOCK_TRIAL', '0');
    const requests = watchRequests(['/plans/daily']);

    try {
      
      await renderApp(ROUTES.home, { as: 'free' });

      
      expect(await screen.findByText(STR.gamification.plan.gate.title)).toBeInTheDocument();
      expect(requests.seen).toEqual([]);
    } finally {
      requests.stop();
      vi.unstubAllEnvs();
    }
  });

  it('пустые списки карточек — «позиций нет», а не падение', async () => {
    
    const plan = getDailyPlan(PERSONAS.lite.userId);
    stubPlan({ ...plan, blocks: [{ ...plan.blocks![0]!, positions: [], positionIds: [] }] });

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(await screen.findByText(STR.home.planEmpty)).toBeInTheDocument();
  });
});
