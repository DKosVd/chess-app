import { screen, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import type { WeeklyReview } from '@/api/rating';
import { themeHref } from '@/features/plan/constants';
import { nextScheduledDate } from '@/features/progress/next-review';
import { getDailyPlan } from '@/mocks/state/plan';
import { learningQueueFor } from '@/mocks/state/review';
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

  it('день закрыт — заливки нет: заливка это состояние, а не оформление карточки', async () => {
    
    stubPlan(closedPlan());

    
    const { container } = await renderApp(ROUTES.home, { as: 'lite' });
    await screen.findByText(STR.home.planDoneTitle);

    
    
    expect(container.querySelector('[class*="bg-accent-deep"]')).toBeNull();
  });

  it('очередь повторения названа по состояниям: что решать сейчас и что ждёт срока', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    
    const cta = await screen.findByRole('link', { name: STR.home.reviewCta });
    const card = cta.closest<HTMLElement>('div.rounded-lg');
    expect(card).not.toBeNull();

    
    
    expect(
      await within(card as HTMLElement).findByText(STR.review.badge.READY),
    ).toBeInTheDocument();
    expect(card).toHaveTextContent(`${STR.review.badge.SCHEDULED}: 1`);
    const due = nextScheduledDate(learningQueueFor(PERSONAS.lite.userId));
    expect(due).not.toBeNull();
    expect(card).toHaveTextContent(
      `${STR.home.reviewUntil} ${longDate(String(due), STR.date.months)}`,
    );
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
  it('даёт быстрый вход в практику, пазлы и челлендж — из меню, а не вторым списком', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });

    
    const block = await screen.findByRole('region', { name: STR.home.moreTraining });
    expect(screen.getByRole('heading', { name: STR.home.moreTraining })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.home.catalogHead })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: new RegExp(STR.nav.catalog) })).toHaveAttribute(
      'href',
      ROUTES.catalog,
    );
    expect(screen.getByRole('link', { name: STR.nav.trainDrills })).toHaveAttribute(
      'href',
      ROUTES.trainDrills,
    );
    expect(screen.getByRole('link', { name: STR.nav.trainPuzzles })).toHaveAttribute(
      'href',
      ROUTES.trainPuzzles,
    );
    expect(screen.getByRole('link', { name: STR.nav.challenge })).toHaveAttribute(
      'href',
      ROUTES.challenge,
    );
    
    expect(block.querySelectorAll('a')).toHaveLength(4);
  });
});

describe('Главная: неделя в карточке прогресса', () => {
  it('объединяет неделю с прогрессом: одна карточка, отдельной нет', async () => {
    
    await renderApp(ROUTES.home, { as: 'lite' });
    const card = await progressCard();

    
    
    expect(await within(card).findByText(STR.home.labels.trainingRating)).toBeInTheDocument();
    expect(await within(card).findByText(STR.home.weekLabels.days)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.weekly.toStats })).toHaveAttribute(
      'href',
      ROUTES.stats,
    );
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
