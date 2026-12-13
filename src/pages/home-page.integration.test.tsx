import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import type { CategoryRating, ProfileResponse } from '@/api/profile';
import { buildProfileResponse } from '@/mocks/handlers/auth';
import { planTaskHref } from '@/features/plan/constants';
import { getDailyPlan } from '@/mocks/state/plan';
import { getGamification } from '@/mocks/state/gamification';
import { fill } from '@/features/gamification/utils/format';
import { catalogHref } from '@/features/catalog/constants';
import { getProgressSnapshot } from '@/mocks/state/progress';
import { pluralForm } from '@/lib/plural';
import { todayIsoDate } from '@/lib/today-iso';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { ROUTES } from '@/routes';




async function radarCard(): Promise<HTMLElement> {
  const elo = await screen.findByRole('button', { name: /Elo .*Показать рейтинг/ });
  fireEvent.mouseOver(elo);
  const title = await screen.findByText(STR.home.radarTitle, {
    selector: '[data-rating-popover] h2',
  });
  const card = title.closest<HTMLElement>('div.rounded-lg');
  if (!card) throw new Error('Карточка многогранника не найдена');
  return card;
}


async function openStreakWeek(): Promise<HTMLElement> {
  const trigger = await screen.findByRole('button', { name: /Показать неделю/ });
  fireEvent.mouseOver(trigger);
  await screen.findByText(STR.home.streakWeekTitle);
  return trigger;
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


function stubPlan(plan: DailyPlan) {
  server.use(http.get('/api/v1/plans/daily', () => HttpResponse.json(plan)));
}


function categoryRow(category: string, rating: number, games = 5): CategoryRating {
  return { category, rating, deviation: 100, volatility: 0.06, games };
}


function profileWithCategories(categories: CategoryRating[]): ProfileResponse {
  return { ...buildProfileResponse(PERSONAS.lite.userId), categories };
}


function planWithThemes(
  themes: {
    topic: string;
    cards: number;
    done?: number;
    quota?: number;
    themeCode?: string;
  }[],
): DailyPlan {
  const seed = getDailyPlan(PERSONAS.lite.userId);
  const sample = seed.blocks?.[0]?.positions?.[0];
  if (!sample) throw new Error('В сиде плана нет карточек — фикстуру не собрать');

  const blocks = themes.map((theme, index) => {
    const positions = Array.from({ length: theme.cards }, (_, card) => ({
      ...sample,
      id: `theme-${index}-card-${card}`,
    }));
    const closed = positions.slice(0, theme.done ?? 0);
    return {
      topic: theme.topic,
      themeId: `theme-${index}`,
      themeCode: theme.themeCode ?? 'tactics',
      positionIds: positions.map((position) => position.id),
      positions,
      coreCount: theme.quota ?? theme.cards,
      done: theme.done ?? 0,
      completedPositionIds: closed.map((position) => position.id),
    };
  });

  
  
  return { ...seed, blocks, plannedCount: 7, done: 0, progressPercent: 13 };
}

describe('Главная: план дня', () => {
  it('день открыт — в шапке только заголовок, старт живёт на маршруте', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    expect(screen.queryByText(STR.home.planDoneTitle)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar', { name: STR.home.queueProgress })).toBeNull();
    expect(screen.queryByRole('link', { name: STR.home.planStart })).not.toBeInTheDocument();
    const path = await screen.findByRole('group', { name: STR.home.planPathAria });
    expect(within(path).getByText(STR.home.planStart)).toBeInTheDocument();
  });

  it('день собран из пяти категорий по десять задач', async () => {
    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    const path = await screen.findByRole('group', { name: STR.home.planPathAria });

    
    expect(within(path).getAllByRole('link')).toHaveLength(50);
    expect(container.querySelectorAll('[data-category-divider]')).toHaveLength(5);
    expect(within(path).getAllByText('0/10')).toHaveLength(5);
    for (const topic of ['Тактика', 'Расчёт', 'Стратегия', 'Защита', 'Эндшпиль']) {
      expect(within(path).getByRole('heading', { name: topic })).toBeInTheDocument();
    }
  });

  it('день слабых мест больше не подписывает категории', async () => {
    
    stubPlan({
      ...planWithThemes([{ topic: 'Вилки', cards: 2 }]),
      weakSpotDay: true,
      weakSpotCategories: ['ENDGAME', 'TACTICS'],
    });

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    expect(screen.queryByText(new RegExp(STR.home.planWeakSpotLabel))).not.toBeInTheDocument();
    expect(screen.queryByText(STR.session.categoryLabels.ENDGAME)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.session.categoryLabels.TACTICS)).not.toBeInTheDocument();
  });

  it('день закрыт — итог дня без действий в шапке', async () => {
    
    stubPlan(closedPlan());

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planDoneTitle);

    
    expect(screen.queryByRole('link', { name: STR.home.planDoneReview })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: STR.home.planDoneTrain })).not.toBeInTheDocument();

    
    expect(screen.queryByRole('link', { name: STR.home.planStart })).not.toBeInTheDocument();
    const planTitle = screen.getByText(STR.home.planDoneTitle);
    const planCard = planTitle.nextElementSibling as HTMLElement | null;
    expect(planCard).toHaveAttribute('data-plan-day');
    expect(planCard?.className).not.toContain('rounded-lg');
    expect(within(planCard!).queryByRole('progressbar')).not.toBeInTheDocument();
    
    expect(
      screen.queryByText(
        `${STR.home.labels.solved} ${closedPlan().plannedCount} ${STR.home.labels.of} ${closedPlan().plannedCount} ${STR.home.labels.planned}`,
      ),
    ).toBeNull();
  });

  it('маршрут показывает задачи узлами и ведёт в выбранную', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 2 }]));

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });

    
    const path = await screen.findByRole('group', { name: STR.home.planPathAria });
    
    const planCard = screen.getByText(STR.home.planTitle).nextElementSibling;
    expect(path.className).not.toContain('overflow-y-auto');
    expect(planCard).toHaveAttribute('data-plan-day');
    expect(planCard?.className).toContain('max-w-[600px]');
    expect(planCard?.className).toContain('mx-auto');
    expect(planCard?.className).not.toContain('h-[calc(');
    expect(planCard?.className).not.toContain('rounded-lg');
    expect(container.querySelector('[data-plan-backdrop]')).toBeNull();
    const nodes = within(path).getAllByRole('link');
    expect(nodes).toHaveLength(2);
    expect(nodes[0]).toHaveAttribute('href', planTaskHref('theme-0-card-0'));
    expect(nodes[1]).toHaveAttribute('href', planTaskHref('theme-0-card-1'));
    expect(nodes[0]).toHaveAccessibleName(/Вилки.*Начать/);
    expect(nodes[0]).toHaveAttribute('aria-current', 'step');
    expect(nodes[1]).toHaveAccessibleName(/Вилки.*Доступна/);

    
    
    const startLabel = within(path).getByText(STR.home.planStart);
    expect(startLabel).toBeInTheDocument();
    expect(startLabel.closest('[data-plan-start-label]')?.className).toContain(
      'animate-[plan-start-bounce_1.6s_ease-in-out_infinite]',
    );
    
    expect(screen.queryByText('Маршрут дня')).not.toBeInTheDocument();
    expect(screen.queryByText(/Тяни карту/)).not.toBeInTheDocument();
    expect(path.querySelector('[data-plan-drag-hint]')).toBeNull();
    expect(path).not.toHaveClass('overflow-y-auto');
    
    expect(container.querySelectorAll('[data-plan-otter]')).toHaveLength(0);
    
    expect(nodes[0]?.querySelector('[data-plan-pulse]')).toBeNull();
    expect(nodes[1]?.querySelector('[data-plan-pulse]')).not.toBeNull();
  });

  it('после первого решения подпись меняется с «Начать» на «Продолжить»', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 3, done: 1 }]));

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const path = await screen.findByRole('group', { name: STR.home.planPathAria });
    const nodes = within(path).getAllByRole('link');
    expect(nodes[0]).toHaveAccessibleName(/Пройдено/);
    expect(nodes[1]).toHaveAttribute('aria-current', 'step');
    expect(nodes[1]).toHaveAccessibleName(/Вилки.*Продолжить/);
    expect(within(path).getByText(STR.home.planContinue)).toBeInTheDocument();
    expect(within(path).queryByText(STR.home.planStart)).not.toBeInTheDocument();
    
    expect(nodes[0]?.querySelector('[data-plan-pulse]')).toBeNull();
    expect(nodes[1]?.querySelector('[data-plan-pulse]')).toBeNull();
    expect(nodes[2]?.querySelector('[data-plan-pulse]')).not.toBeNull();
    
    expect(screen.queryByRole('link', { name: STR.home.planContinue })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: STR.home.planStart })).not.toBeInTheDocument();
  });

  it('пройденные точки соединяет зелёная линия', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 3, done: 2 }]));

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('group', { name: STR.home.planPathAria });

    
    
    const line = container.querySelector('[data-plan-progress-line]');
    expect(line).not.toBeNull();
    expect(line?.closest('[data-plan-map-content]')).not.toBeNull();
    expect(line?.querySelectorAll('line')).toHaveLength(1);
    expect(container.querySelector('[data-plan-map-content] [data-plan-progress-fill]')).toBeNull();
    expect(container.querySelector('[data-plan-map-bleed]')).not.toBeNull();
  });

  it('в закрытом дне линия доходит до финиша, без карточной заливки', async () => {
    
    stubPlan(closedPlan());

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('group', { name: STR.home.planPathAria });

    
    expect(container.querySelectorAll('[data-plan-progress-line] line').length).toBeGreaterThan(1);
    expect(container.querySelector('[data-plan-progress-fill]')).toBeNull();
  });

  it('карточка задач дня показывает серверные веса, порог и пункты', async () => {
    await renderApp(ROUTES.home, { as: 'lite' });

    const heading = await screen.findByRole('heading', { name: STR.gamification.day.title });
    const card = heading.closest('[data-day-quests]');
    expect(card).not.toBeNull();
    expect(
      within(card as HTMLElement).getByText(
        fill(STR.gamification.day.progress, { done: 63, left: 7 }),
      ),
    ).toBeInTheDocument();
    expect(within(card as HTMLElement).getByText(STR.gamification.quest.plan)).toBeInTheDocument();
    
    expect(
      within(card as HTMLElement).getByRole('link', {
        name: new RegExp(STR.gamification.quest.plan),
      }),
    ).toHaveAttribute('href', ROUTES.home);
    expect(within(card as HTMLElement).getByText('25%')).toBeInTheDocument();
    
    expect(
      within(card as HTMLElement).getByLabelText(
        fill(STR.gamification.day.thresholdStreakAria, { threshold: 70 }),
      ),
    ).toBeInTheDocument();
    expect(
      within(card as HTMLElement).getByLabelText(STR.gamification.day.thresholdRewardAria),
    ).toBeInTheDocument();
    expect(within(card as HTMLElement).queryByText('Порог 70%')).toBeNull();
  });

  it('в триале бесплатный видит план и вторичные задачи', async () => {
    const requests = watchRequests(['/plans/daily']);

    await renderApp(ROUTES.home, { as: 'free' });

    
    expect(screen.queryByText(fill(STR.gamification.trial.chip, { used: 2, total: 5 }))).toBeNull();
    expect(await screen.findByRole('group', { name: STR.home.planPathAria })).toBeInTheDocument();
    expect(document.querySelector('[data-day-quests]')?.getAttribute('data-variant')).toBe(
      'secondary',
    );
    expect(requests.seen.length).toBeGreaterThan(0);
    requests.stop();
  });

  it('закрытый день показывает итог один раз и отправляет result-seen', async () => {
    const snapshot = getGamification(PERSONAS.lite.userId);
    const requests = watchRequests(['/me/gamification/day/result-seen']);
    server.use(
      http.get('/api/v1/me/gamification', () =>
        HttpResponse.json({
          ...snapshot,
          day: {
            ...snapshot.day,
            state: 'full',
            weightDone: 100,
            resultSeen: false,
            result: {
              xp: 135,
              pebbles: 10,
              parts: [{ code: 'PLAN', label: 'План дня', xp: 60 }],
              achievements: [],
            },
          },
        }),
      ),
    );

    await renderApp(ROUTES.home, { as: 'lite' });

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(STR.gamification.result.full)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: STR.gamification.result.close }));
    await waitFor(() => expect(requests.seen).toContain('/me/gamification/day/result-seen'));
    requests.stop();
  });

  it('план скроллится вместе со страницей, без внутреннего блока', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 3 }]));
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const path = await screen.findByRole('group', { name: STR.home.planPathAria });
    const content = path.querySelector<HTMLElement>('[data-plan-map-content]');
    if (!content) throw new Error('Полотно карты не найдено');

    
    expect(path).not.toHaveClass('overflow-y-auto');
    expect(path.className).not.toContain('max-h-[');
    expect(path).not.toHaveAttribute('tabindex');
    expect(content.style.transform).toBe('');
    expect(path.querySelector('[data-plan-drag-hint]')).toBeNull();
  });

  it('в закрытом дне узлы маршрута помечены пройденными', async () => {
    
    stubPlan(closedPlan());

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });

    
    const path = await screen.findByRole('group', { name: STR.home.planPathAria });
    const nodes = within(path).getAllByRole('link');
    expect(nodes.length).toBeGreaterThan(0);
    for (const node of nodes) {
      expect(node).toHaveAccessibleName(/Пройдено/);
    }
    
    const otters = Array.from(container.querySelectorAll('[data-plan-otter]'));
    expect(otters.map((otter) => otter.getAttribute('data-otter-number'))).toEqual([
      '3',
      '8',
      '13',
      '18',
      '23',
      '28',
      '33',
      '38',
      '43',
      '48',
    ]);
    for (const otter of otters) {
      expect(otter).toHaveAttribute('src', '/otter.png');
      expect(otter).toHaveClass('size-[200px]');
    }
  });

  it('счёт темы — по выданным карточкам, а не по квоте темы', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 2, done: 1, quota: 7 }]));

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    const sign = (await screen.findByRole('heading', { name: 'Вилки' })).parentElement;
    expect(sign).toHaveTextContent('1/2');
    
    const divider = sign?.closest('[data-category-divider]');
    expect(divider?.className).toContain('justify-center');
    expect(divider?.querySelectorAll('[data-category-divider-line]')).toHaveLength(2);
    expect(sign?.className).toContain('rounded-full');

    
    
    expect(screen.queryByRole('progressbar', { name: STR.home.queueProgress })).toBeNull();
    expect(screen.queryByText('13%')).not.toBeInTheDocument();
    
    expect(screen.queryByText(/Осталось/)).not.toBeInTheDocument();
  });

  it('счёт категории окрашен по-своему: разные уровни карты видны без чтения подписи', async () => {
    
    stubPlan(
      planWithThemes([
        { topic: 'Тактика', cards: 1, themeCode: 'tactics' },
        { topic: 'Эндшпиль', cards: 1, themeCode: 'endgame' },
      ]),
    );

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByRole('heading', { name: 'Эндшпиль' });

    
    expect(container.querySelectorAll('[data-category-divider]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-category-divider-line]')).toHaveLength(4);
    
    expect(container.querySelectorAll('[data-plan-otter]')).toHaveLength(0);
    const badges = container.querySelectorAll('[data-category-tone]');
    expect(badges).toHaveLength(2);
    expect(badges[0]?.getAttribute('data-category-tone')).toBe('tactics');
    expect(badges[1]?.getAttribute('data-category-tone')).toBe('endgame');
    expect(badges[0]?.className).not.toBe(badges[1]?.className);
  });

  it('списки карточек пришли `null` — страница не падает, а говорит «позиций нет»', async () => {
    
    
    
    const plan = planWithThemes([
      { topic: 'Вилки', cards: 2 },
      { topic: 'Связки', cards: 0, quota: 7 },
    ]);
    stubPlan({
      ...plan,
      blocks: (plan.blocks ?? []).map((block, index) =>
        index === 0
          ? block
          : { ...block, positions: null, positionIds: null, completedPositionIds: null },
      ),
    });

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    expect(await screen.findByText(STR.home.planRowEmpty)).toBeInTheDocument();
    expect(screen.queryByText(STR.errorBoundary.title)).toBeNull();
    expect(screen.queryByText('0/7')).toBeNull();

    
    expect(await screen.findByRole('heading', { name: 'Вилки' })).toBeInTheDocument();
  });

  it('тема без выданных задач говорит «позиций нет» и не ведёт на тему', async () => {
    
    stubPlan(
      planWithThemes([
        { topic: 'Вилки', cards: 2 },
        { topic: 'Связки', cards: 0, quota: 7 },
      ]),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    expect(await screen.findByText(STR.home.planRowEmpty)).toBeInTheDocument();
    expect(screen.queryByText('0/7')).toBeNull();

    
    expect(screen.getByRole('heading', { name: 'Связки' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Связки' })).toBeNull();
    
    expect(screen.getByRole('link', { name: /Вилки.*Начать/ })).toHaveAttribute(
      'href',
      planTaskHref('theme-0-card-0'),
    );
  });

  it('день без выданных задач — «план не собран», а не полоса 0 % и «0/0»', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 0, quota: 7 }]));

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(await screen.findByText(STR.home.planEmpty)).toBeInTheDocument();
    const planCard = screen.getByText(STR.home.planTitle).nextElementSibling as HTMLElement | null;
    expect(planCard).toHaveAttribute('data-plan-day');
    expect(within(planCard!).queryByRole('progressbar')).toBeNull();
    expect(screen.queryByRole('link', { name: STR.home.planStart })).toBeNull();
    expect(screen.queryByText(STR.home.planRowEmpty)).toBeNull();
    expect(screen.queryByText(STR.home.planDoneTitle)).toBeNull();
  });

  it('день открыт — карточка плана нейтральная, без синей заливки', async () => {
    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });

    
    
    expect(await screen.findByRole('group', { name: STR.home.planPathAria })).toBeInTheDocument();
    expect(container.querySelector('[class*="bg-accent-deep"]')).toBeNull();
  });

  it('день закрыт — карточка тоже без синей заливки', async () => {
    
    stubPlan(closedPlan());

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planDoneTitle);

    
    expect(container.querySelector('[class*="bg-accent-deep"]')).toBeNull();
  });

  it('пока день грузится, карточка уже нейтральная', async () => {
    
    server.use(http.get('/api/v1/plans/daily', () => new Promise(() => {})));

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.common.loading);

    
    expect(container.querySelector('[class*="bg-accent-deep"]')).toBeNull();
  });

  it('карточки очереди на главной нет: состояния называет сам раздел', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    
    
    expect(screen.queryByRole('link', { name: STR.home.reviewCta })).toBeNull();
    expect(screen.queryByText(STR.home.reviewUntil)).toBeNull();
  });

  it('у FREE после триала — мягкая плашка плана и ни одного запроса', async () => {
    
    const snapshot = getGamification(PERSONAS.free.userId);
    server.use(
      http.get('/api/v1/me/gamification', () =>
        HttpResponse.json({
          ...snapshot,
          trial: { active: false, daysUsed: 5, daysTotal: 5, finishedOn: '2026-11-20' },
          day: { ...snapshot.day, setCode: 'FREE' },
        }),
      ),
    );
    const requests = watchRequests(['/plans/daily']);

    
    await renderApp(ROUTES.home, { as: 'free' });
    await screen.findByText(STR.gamification.plan.gate.title);

    
    expect(screen.getByText(STR.gamification.plan.gate.body)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.gamification.plan.gate.tariffs })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.queryByRole('link', { name: STR.home.planStart })).not.toBeInTheDocument();
    const gate = screen
      .getByText(STR.gamification.plan.gate.title)
      .closest('[data-plan-soft-gate]');
    expect(gate).not.toBeNull();
    expect(within(gate as HTMLElement).queryByRole('progressbar')).toBeNull();

    
    expect(requests.seen).toEqual([]);
    requests.stop();
  });
});

describe('Главная: кнопка статистики и место фигуры', () => {
  it('кнопка Elo ведёт в статистику, а неделя со стриком живёт на главной', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    fireEvent.mouseOver(await screen.findByRole('button', { name: /Elo .*Показать рейтинг/ }));
    expect(await screen.findByRole('link', { name: STR.home.statsCta })).toHaveAttribute(
      'href',
      ROUTES.stats,
    );
    
    
    expect(await screen.findByRole('button', { name: /Показать неделю/ })).toBeInTheDocument();
    expect(screen.queryByText(STR.stats.weekLabels.days)).toBeNull();
  });

  it('слева — план, справа — серия, идея, задачи и тренировка с курсами', async () => {
    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    const radar = await radarCard();

    const before = (first: Element, second: Element): boolean =>
      (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    const aside = container.querySelector<HTMLElement>('[data-home-aside]');
    const dayColumn = container.querySelector<HTMLElement>('[data-home-day]');
    expect(aside).not.toBeNull();
    expect(dayColumn).not.toBeNull();
    const pageGrid = aside!.parentElement;
    expect(pageGrid?.className).toContain('lg:grid-cols-[minmax(0,1fr)_22rem]');
    expect(pageGrid?.className).toContain('xl:grid-cols-[minmax(0,1fr)_26rem]');
    
    expect(pageGrid?.className).toContain('items-start');
    expect(pageGrid?.className).not.toContain('items-stretch');
    expect(dayColumn?.className).not.toContain('lg:contents');
    
    expect(aside?.className).toContain('lg:self-stretch');
    const asideSticky = aside!.querySelector<HTMLElement>('[data-home-aside-sticky]');
    expect(asideSticky).not.toBeNull();
    expect(asideSticky?.className).toContain('lg:sticky');
    expect(asideSticky?.style.top).toBe('24px');

    
    const dayTitle = await screen.findByText(STR.gamification.day.title);
    const dayCard = dayTitle.closest('[data-day-quests]');
    const peekRow = asideSticky!.children[0] as HTMLElement;
    expect(peekRow).toHaveAttribute('data-level-card');
    expect(peekRow.querySelector('[data-streak-peek]')).not.toBeNull();
    expect(peekRow.querySelector('[aria-label="120 Камушков"]')).not.toBeNull();
    expect(within(peekRow).getByText('Ур. 10')).toBeInTheDocument();
    expect(within(peekRow).getByRole('progressbar')).toBeInTheDocument();
    expect(
      within(peekRow).getByRole('button', { name: /Elo .*Показать рейтинг/ }),
    ).toBeInTheDocument();
    
    for (const chip of within(peekRow)
      .getAllByRole('button')
      .filter(
        (button) =>
          button.hasAttribute('data-streak-peek') || button.hasAttribute('data-rating-peek'),
      )) {
      expect(chip).toHaveClass('h-9');
    }
    expect(within(peekRow).queryByText(/подряд/)).toBeNull();
    expect(within(peekRow).getByRole('button', { name: /Показать неделю/ })).not.toContainElement(
      peekRow.querySelector('[aria-label="120 Камушков"]'),
    );
    const idea = await screen.findByText('Идея дня — занимай центр сразу');
    const ideaCard = idea.closest('[data-idea-day-row]');
    expect(asideSticky!.children).toHaveLength(5);
    expect(asideSticky!.children[0]).toBe(peekRow);
    expect(asideSticky!.children[1]).toBe(ideaCard);
    expect(asideSticky!.children[2]).toBe(dayCard);
    
    expect(asideSticky!.lastElementChild).toHaveAttribute('data-catalog-card');
    expect(before(peekRow, idea)).toBe(true);
    expect(before(idea, dayTitle)).toBe(true);

    
    const cta = screen.getByRole('link', { name: STR.home.statsCta });
    const planTitle = screen.getByText(STR.home.planTitle);
    const planCard = planTitle.nextElementSibling;
    expect(dayColumn!.children).toHaveLength(2);
    expect(dayColumn!.children[0]).toBe(planTitle);
    expect(dayColumn!.children[1]).toBe(planCard);
    expect(planCard).toHaveAttribute('data-plan-day');
    expect(radar.closest('[data-rating-popover]')).not.toBeNull();
    expect(before(radar, cta)).toBe(true);
    
    expect(cta.className).toContain('bg-accent-soft');
    expect(cta.className).toContain('border-transparent');
  });

  it('«Подробнее» показывает итоги тренировок за всё время', async () => {
    await renderApp(ROUTES.home, { as: 'lite' });
    await openStreakWeek();

    fireEvent.click(await screen.findByRole('button', { name: STR.home.streakDetails }));

    const title = await screen.findByText(STR.home.streakDetailsTitle);
    const dialog = title.closest('[data-streak-details]');
    expect(dialog).not.toBeNull();
    expect(within(dialog as HTMLElement).getByText(STR.home.streakBest)).toBeInTheDocument();
    expect(within(dialog as HTMLElement).getByText(STR.home.streakTotalDays)).toBeInTheDocument();
    expect(within(dialog as HTMLElement).getByText(STR.home.streakPositions)).toBeInTheDocument();
    expect(within(dialog as HTMLElement).getByText(STR.home.streakMonthsTitle)).toBeInTheDocument();
    expect(within(dialog as HTMLElement).getAllByRole('region').length).toBeGreaterThan(0);
  });

  it('показывает неделю из семи дней и отмечает текущий день', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await openStreakWeek();

    
    const week = await screen.findByRole('list', { name: STR.home.streakWeekAria });
    expect(within(week).getAllByRole('listitem')).toHaveLength(7);
    expect(
      within(week).getByRole('listitem', { name: new RegExp(STR.home.streakWeekToday) }),
    ).toHaveAttribute('aria-current', 'date');
  });

  it('стрик — число и фраза в карточке недели, а не в шапке', async () => {
    
    const streak = getProgressSnapshot(PERSONAS.lite.userId).streak;
    expect(streak).toBeGreaterThan(0);

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await openStreakWeek();

    
    const week = await screen.findByRole('list', { name: STR.home.streakWeekAria });
    const weekCard = week.closest('div.rounded-lg') as HTMLElement;
    const phrase = await within(weekCard).findByText(pluralForm(streak, STR.home.streakForms));
    expect(phrase.parentElement?.querySelector('.figure')?.textContent).toBe(String(streak));

    
    const title = await screen.findByRole('heading', { level: 1, name: STR.nav.home });
    expect(title.parentElement).not.toContainElement(phrase);
    expect(screen.getByRole('complementary')).not.toContainElement(phrase);
  });

  it('видимая шапка называет место и говорит, чего ждёт доска', async () => {
    await renderApp(ROUTES.home, { as: 'lite' });

    
    
    const title = await screen.findByRole('heading', { level: 1, name: STR.nav.home });
    expect(title).toBeVisible();
    expect(title.closest('header')).toHaveTextContent(STR.home.title);
  });

  it('в задачах дня есть путь к остальным заданиям', async () => {
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const all = await screen.findByRole('link', { name: STR.gamification.day.all });
    expect(all).toHaveAttribute('href', ROUTES.tasks);
  });

  it('каталог на главной ведёт в три своих таба', async () => {
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const card = (await screen.findByText(STR.catalog.coursesHint)).closest('[data-catalog-card]');
    expect(card).not.toBeNull();
    expect(
      within(card as HTMLElement).getByRole('link', {
        name: new RegExp(`^${STR.catalog.coursesTitle}`),
      }),
    ).toHaveAttribute('href', catalogHref('courses'));
    expect(
      within(card as HTMLElement).getByRole('link', {
        name: new RegExp(`^${STR.catalog.ideasTitle}`),
      }),
    ).toHaveAttribute('href', catalogHref('ideas'));
    expect(
      within(card as HTMLElement).getByRole('link', {
        name: new RegExp(`^${STR.catalog.masterGamesTitle}`),
      }),
    ).toHaveAttribute('href', catalogHref('games'));
  });
});

describe('Главная: многогранник по типам задач', () => {
  it('поле Elo открывает блок «По типам задач» при наведении', async () => {
    await renderApp(ROUTES.home, { as: 'lite' });

    const elo = await screen.findByRole('button', { name: /Elo .*Показать рейтинг/ });
    fireEvent.mouseOver(elo);

    const popover = await screen.findByText(STR.home.radarTitle, {
      selector: '[data-rating-popover] h2',
    });
    expect(popover).toBeInTheDocument();
    expect(
      within(popover.closest('[data-rating-popover]') as HTMLElement).getByText(STR.home.radarLead),
    ).toBeInTheDocument();
  });

  it('рисует форму по рейтингам типов из профиля и называет числа рядом', async () => {
    
    server.use(
      http.get('/api/v1/profile', () =>
        HttpResponse.json(
          profileWithCategories([
            categoryRow('TACTICS', 1560, 0),
            categoryRow('DEFENSE', 1480, 0),
            categoryRow('ENDGAME', 1390, 0),
          ]),
        ),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });
    const card = await radarCard();

    
    
    
    
    const shape = await within(card).findByRole('img', { name: STR.home.radarAria });
    const labelsOnCanvas = [...shape.querySelectorAll('text')].map((t) => t.textContent ?? '');
    expect(labelsOnCanvas).toHaveLength(3);
    const labelsText = labelsOnCanvas.join(' | ');
    expect(labelsText).toContain(STR.session.categoryLabels.TACTICS);
    expect(labelsText).toContain('1560');
    expect(labelsText).toContain('1390');
    
    
    expect(within(card).getAllByText(STR.session.categoryLabels.TACTICS)).toHaveLength(1);
    expect(within(card).queryByRole('list')).toBeNull();
    
    
    expect(within(card).getByText(STR.home.radarLead)).toBeInTheDocument();
  });

  it('строк меньше трёх — блок говорит словами, а не рисует обрубок', async () => {
    
    server.use(
      http.get('/api/v1/profile', () =>
        HttpResponse.json(
          profileWithCategories([categoryRow('TACTICS', 1560), categoryRow('DEFENSE', 1480)]),
        ),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });
    const card = await radarCard();

    
    expect(await within(card).findByText(STR.home.radarEmpty)).toBeInTheDocument();
    expect(within(card).queryByRole('img', { name: STR.home.radarAria })).toBeNull();
    expect(within(card).queryByText(STR.session.categoryLabels.TACTICS)).toBeNull();
    
    expect(within(card).queryByText(STR.home.radarLead)).toBeNull();
  });
});

describe('Главная: идея дня', () => {
  const ideaId = '06060606-0606-4606-8606-060606060607';

  it('строка называет материал дня и ведёт в него', async () => {
    
    server.use(
      http.get('/api/v1/catalog/ideas/today', () =>
        HttpResponse.json({
          id: ideaId,
          date: todayIsoDate(),
          title: 'Идея дня — занимай центр сразу',
          body: 'Первый ход пешкой в центр отбирает у соперника половину доски.',
          authorName: 'Strong Moves',
          fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          pgn: '1. e4 e5',
          status: 'PUBLISHED',
        }),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const ideaTitle = await screen.findByText('Идея дня — занимай центр сразу');
    const ideaCard = ideaTitle.closest('[data-idea-day-row]');
    expect(ideaCard).not.toBeNull();
    expect(
      within(ideaCard as HTMLElement).getByText(STR.catalog.ideaDay.rowTitle),
    ).toBeInTheDocument();

    
    expect(screen.getByRole('link', { name: STR.catalog.ideaDay.open })).toHaveAttribute(
      'href',
      ROUTES.catalogIdea.replace(':id', ideaId),
    );

    
    
    expect(ideaCard).toHaveClass('bg-accent-soft', 'border-accent-edge');
  });

  it('идея дня стоит в правом столбце перед задачами дня', async () => {
    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText('Идея дня — занимай центр сразу');

    
    const aside = container.querySelector<HTMLElement>('[data-home-aside]');
    expect(aside).not.toBeNull();
    const peek = aside!.querySelector<HTMLElement>('[data-streak-peek]');
    expect(peek).not.toBeNull();
    const idea = within(aside!).getByText('Идея дня — занимай центр сразу');
    const dayTitle = within(aside!).getByText(STR.gamification.day.title);
    expect(peek!.compareDocumentPosition(idea) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(idea.compareDocumentPosition(dayTitle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(aside!).queryByText(STR.home.radarTitle)).toBeNull();
    expect(idea.closest('[data-idea-day-row]')).not.toBeNull();
  });

  it('без публикации на сегодня строки нет вовсе', async () => {
    
    server.use(
      http.get('/api/v1/catalog/ideas/today', () => new HttpResponse(null, { status: 404 })),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    
    
    expect(await screen.findByText(STR.home.planTitle)).toBeInTheDocument();
    expect(screen.queryByText(STR.catalog.ideaDay.rowTitle)).not.toBeInTheDocument();
    expect(screen.queryByText(STR.catalog.ideaDay.emptyTitle)).not.toBeInTheDocument();
  });
});
