import { screen, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import type { CategoryRating, ProfileResponse } from '@/api/profile';
import type { WeeklyReview } from '@/api/rating';
import { buildProfileResponse } from '@/mocks/handlers/auth';
import { PLAN_PANEL, themeHref } from '@/features/plan/constants';
import { getDailyPlan } from '@/mocks/state/plan';
import { longDate } from '@/lib/format-date';
import { pluralForm } from '@/lib/plural';
import { todayIsoDate } from '@/lib/today-iso';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { ROUTES } from '@/routes';




async function metric(label: string): Promise<string> {
  const el = await screen.findByText(label);
  const block = el.closest('li') ?? el.closest('div');
  if (!block) throw new Error(`Блок метрики «${label}» не найден`);
  
  
  const value = block.querySelector('.figure') ?? block.querySelector('span');
  return value?.textContent?.trim() ?? '';
}


async function progressCard(): Promise<HTMLElement> {
  const card = (await screen.findByText(STR.home.progressTitle)).closest<HTMLElement>(
    'div.rounded-lg',
  );
  if (!card) throw new Error('Карточка прогресса не найдена');
  return card;
}


async function radarCard(): Promise<HTMLElement> {
  const card = (await screen.findByText(STR.home.radarTitle)).closest<HTMLElement>(
    'div.rounded-lg',
  );
  if (!card) throw new Error('Карточка многогранника не найдена');
  return card;
}


function weeklyWith(over: Partial<WeeklyReview> = {}): WeeklyReview {
  return {
    weekStart: '2026-09-14',
    trainingDays: 5,
    positionsAttempted: 41,
    independent: 32,
    withError: 5,
    withHelp: 4,
    ratingBefore: 1488,
    ratingAfter: 1500,
    ratingDelta: 12,
    reviewPositionIds: [],
    demotionRecommended: true,
    ...over,
  };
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
  themes: { topic: string; cards: number; done?: number; quota?: number }[],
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
      themeCode: 'tactics',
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
  it('день открыт — шапка плана ведёт в тему и меряет выполнение', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    expect(screen.queryByText(STR.home.planDoneTitle)).not.toBeInTheDocument();
    expect(
      await screen.findByRole('progressbar', { name: STR.home.queueProgress }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.home.planOpen })).toBeInTheDocument();
  });

  it('день закрыт — итог дня и два выхода вместо «Начать» и полосы', async () => {
    
    stubPlan(closedPlan());

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planDoneTitle);

    
    expect(screen.getByRole('link', { name: STR.home.planDoneReview })).toHaveAttribute(
      'href',
      ROUTES.review,
    );
    expect(screen.getByRole('link', { name: STR.home.planDoneTrain })).toHaveAttribute(
      'href',
      ROUTES.trainingRoom,
    );

    
    expect(screen.queryByRole('link', { name: STR.home.planOpen })).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    
    expect(
      screen.getByText(
        `${STR.home.labels.solved} ${closedPlan().plannedCount} ${STR.home.labels.of} ${closedPlan().plannedCount} ${STR.home.labels.planned}`,
      ),
    ).toBeInTheDocument();
  });

  it('счёт темы — по выданным карточкам, а не по квоте темы', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 2, done: 1, quota: 7 }]));

    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    const row = await screen.findByRole('link', { name: 'Вилки' });
    expect(within(row).getByText('1/2')).toBeInTheDocument();

    
    expect(screen.getByRole('progressbar', { name: STR.home.queueProgress })).toHaveAttribute(
      'aria-valuenow',
      '50',
    );
    
    expect(
      screen.getByText(`${STR.home.planLeft} 1 ${pluralForm(1, STR.home.planForms)}`),
    ).toBeInTheDocument();
    
    expect(
      screen.getByText(
        `2 ${pluralForm(2, STR.home.planForms)} · 1 ${pluralForm(1, STR.home.themeForms)}`,
      ),
    ).toBeInTheDocument();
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

    
    expect(
      screen.getByText(`${STR.home.planLeft} 2 ${pluralForm(2, STR.home.planForms)}`),
    ).toBeInTheDocument();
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

    
    expect(screen.queryByRole('link', { name: 'Связки' })).toBeNull();
    
    expect(screen.getByRole('link', { name: 'Вилки' })).toHaveAttribute(
      'href',
      themeHref('theme-0'),
    );
  });

  it('день без выданных задач — «план не собран», а не полоса 0 % и «0/0»', async () => {
    
    stubPlan(planWithThemes([{ topic: 'Вилки', cards: 0, quota: 7 }]));

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(await screen.findByText(STR.home.planEmpty)).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.queryByRole('link', { name: STR.home.planOpen })).toBeNull();
    expect(screen.queryByText(STR.home.planRowEmpty)).toBeNull();
    expect(screen.queryByText(STR.home.planDoneTitle)).toBeNull();
  });

  it('день и дата видны до ответа сервера: шапка не ждёт план', async () => {
    
    server.use(http.get('/api/v1/plans/daily', () => new Promise(() => {})));

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(screen.getByText(longDate(todayIsoDate(), STR.date.months))).toBeInTheDocument();
  });

  it('дата плана важнее локальной: сервер — источник правды о дне', async () => {
    
    stubPlan({ ...getDailyPlan(PERSONAS.lite.userId), date: '2026-09-28' });

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    
    
    expect(
      await screen.findByText(longDate('2026-09-28', STR.date.months), { exact: false }),
    ).toBeInTheDocument();
  });

  it('день открыт — панель плана залита акцентом, и действие внутри неё светлое', async () => {
    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });

    
    const cta = await screen.findByRole('link', { name: STR.home.planOpen });

    
    
    const panel = container.querySelector<HTMLElement>('[class*="bg-accent-deep"]');
    expect(panel).not.toBeNull();
    expect(panel?.className).toContain('text-accent-ink');

    
    
    expect(cta.className).toContain('bg-accent-ink');
    expect(cta.className).toContain('text-accent-deep');
  });

  it('день закрыт — панель остаётся залитой: заливка принадлежит панели, а не состоянию дня', async () => {
    
    stubPlan(closedPlan());

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planDoneTitle);

    
    
    
    const panel = container.querySelector<HTMLElement>('[class*="bg-accent-deep"]');
    expect(panel).not.toBeNull();
    expect(panel?.className).toContain('text-accent-ink');
    expect(container.querySelector('.text-good-text')).toBeNull();
  });

  it('пока день грузится, панель уже залита: ожидание живёт на чернилах области', async () => {
    
    server.use(http.get('/api/v1/plans/daily', () => new Promise(() => {})));

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.common.loading);

    
    
    
    const panel = container.querySelector<HTMLElement>('[class*="bg-accent-deep"]');
    expect(panel).not.toBeNull();
    expect(panel?.querySelector('.text-accent-ink-2')).not.toBeNull();
    expect(panel?.querySelector('.text-ink-3')).toBeNull();
  });

  it('карточки очереди на главной нет: состояния называет сам раздел', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planTitle);

    
    
    
    expect(screen.queryByRole('link', { name: STR.home.reviewCta })).toBeNull();
    expect(screen.queryByText(STR.home.reviewUntil)).toBeNull();
  });

  it('у FREE плана нет: компактная плашка вместо дня и ни одного запроса', async () => {
    
    const requests = watchRequests(['/plans/daily']);

    
    await renderApp(ROUTES.home, { as: 'free' });
    await screen.findByText(STR.home.planTitle);

    
    expect(await screen.findByText(STR.access.paidCardText)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.queryByRole('link', { name: STR.home.planOpen })).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    
    expect(requests.seen).toEqual([]);
    requests.stop();
  });
});

describe('Главная: игры тренинг-рума', () => {
  it('даёт быстрый вход в подразделы тренинг-рума — из меню, а не вторым списком', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const block = await screen.findByRole('region', { name: STR.home.moreTraining });
    expect(screen.getByRole('heading', { name: STR.home.moreTraining })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.home.catalogHead })).toBeInTheDocument();
    
    expect(within(block).getByRole('link', { name: new RegExp(STR.nav.catalog) })).toHaveAttribute(
      'href',
      ROUTES.catalog,
    );
    for (const [label, href] of [
      [STR.nav.trainDrills, ROUTES.trainDrills],
      [STR.nav.trainMasterMoves, ROUTES.trainMasterMoves],
      [STR.nav.trainPuzzles, ROUTES.trainPuzzles],
      [STR.nav.challenge, ROUTES.challenge],
    ] as const) {
      expect(within(block).getByRole('link', { name: new RegExp(label) })).toHaveAttribute(
        'href',
        href,
      );
    }
    
    expect(block.querySelectorAll('a')).toHaveLength(5);
  });

  it('колонки считает сетка, а не окно: карточка не сжимается до вылезания текста', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    const block = await screen.findByRole('region', { name: STR.home.moreTraining });
    
    const grid = block.querySelector('div');

    
    
    
    
    expect(grid?.className).toContain('repeat(auto-fit,minmax(13rem,1fr))');
    
    const card = within(block).getByRole('link', { name: new RegExp(STR.nav.trainDrills) });
    expect(card.querySelector(':scope > span:last-child')?.className).toContain('min-w-0');
  });
});

describe('Главная: неделя в карточке прогресса', () => {
  it('объединяет неделю с прогрессом, а фигуру ставит в колонку дня', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    const card = await progressCard();
    const radar = await radarCard();

    
    expect(await within(card).findByText(STR.home.labels.days)).toBeInTheDocument();
    expect(await within(card).findByText(STR.home.weekLabels.days)).toBeInTheDocument();
    expect(within(card).queryByRole('img', { name: STR.home.radarAria })).toBeNull();
    expect(screen.getByRole('link', { name: STR.weekly.toStats })).toHaveAttribute(
      'href',
      ROUTES.stats,
    );

    
    
    
    
    const before = (first: Element, second: Element): boolean =>
      (first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    const plan = screen.getByText(STR.home.planTitle);
    const idea = screen.getByText(STR.catalog.ideaDay.rowTitle);
    const strip = screen.getByRole('region', { name: STR.home.moreTraining });
    const dayGrid = radar.parentElement;
    expect(dayGrid?.className).toContain('xl:grid-cols-[minmax(0,1fr)_22rem]');
    expect(dayGrid?.contains(plan)).toBe(true);
    expect(dayGrid?.contains(idea)).toBe(true);
    expect(dayGrid?.contains(radar)).toBe(true);
    
    expect(before(plan, idea)).toBe(true);
    expect(before(idea, radar)).toBe(true);
    expect(before(radar, strip)).toBe(true);
    
    expect(before(radar, card)).toBe(true);

    
    
    
    
    
    expect(dayGrid?.className).not.toContain('items-start');
    const planCard = plan.closest<HTMLElement>('div.rounded-lg');
    expect(planCard?.className).toContain('flex-1');
    expect(planCard?.className).toContain('flex-col');
    expect(planCard?.querySelector('p.mt-auto')).not.toBeNull();
  });

  it('считает доли попыток: решённые и самостоятельные', async () => {
    
    const weekly = weeklyWith();
    server.use(http.get('/api/v1/progress/weekly-review', () => HttpResponse.json(weekly)));

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    
    expect(await metric(STR.home.weekLabels.days)).toBe(`${weekly.trainingDays}`);
    expect(await metric(STR.home.weekLabels.positions)).toBe(`${weekly.positionsAttempted}`);
    expect(await metric(STR.home.weekLabels.solved)).toBe('100%');
    expect(await metric(STR.home.weekLabels.independent)).toBe('78%');
  });

  it('доля решённых не превышает 100 %, даже если счётчики спорят', async () => {
    
    server.use(
      http.get('/api/v1/progress/weekly-review', () =>
        HttpResponse.json(
          weeklyWith({ positionsAttempted: 10, independent: 8, withError: 3, withHelp: 3 }),
        ),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(await metric(STR.home.weekLabels.solved)).toBe('100%');
  });

  it('пустая неделя — спокойный текст вместо нулей', async () => {
    
    server.use(
      http.get('/api/v1/progress/weekly-review', () =>
        HttpResponse.json(
          weeklyWith({
            trainingDays: 0,
            positionsAttempted: 0,
            independent: 0,
            withError: 0,
            withHelp: 0,
            ratingDelta: 0,
          }),
        ),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    
    const card = await progressCard();
    expect(await within(card).findByText(STR.weekly.empty)).toBeInTheDocument();
    expect(within(card).queryByText(STR.home.weekLabels.solved)).toBeNull();
  });

  it('сбой недельного итога не гасит страницу', async () => {
    
    server.use(
      http.get('/api/v1/progress/weekly-review', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: 400 }),
      ),
    );

    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    expect(await screen.findByText(STR.weekly.error)).toBeInTheDocument();
    expect(await screen.findByText(STR.home.planTitle)).toBeInTheDocument();
  });
});

describe('Главная: многогранник по типам задач', () => {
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

    
    expect(await screen.findByText(STR.catalog.ideaDay.rowTitle)).toBeInTheDocument();
    expect(screen.getByText('Идея дня — занимай центр сразу')).toBeInTheDocument();

    
    expect(screen.getByRole('link', { name: STR.catalog.ideaDay.open })).toHaveAttribute(
      'href',
      ROUTES.catalogIdea.replace(':id', ideaId),
    );

    
    
    
    const row = screen.getByText(STR.catalog.ideaDay.rowTitle).closest('[class*="border-accent"]');
    expect(row).toHaveClass('bg-accent-soft', 'border-accent-edge');
    expect(row).not.toHaveClass('bg-accent-deep');
    expect(PLAN_PANEL).toContain('bg-accent-deep');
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
