import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, delay, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { ProgressSnapshot } from '@/api/progress';
import type { WeeklyReview } from '@/api/rating';
import { HTTP_STATUS } from '@/constants';
import { recordDrillAttempt } from '@/mocks/state/drills';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';




function metric(label: string): string {
  const block = screen.getByText(label).closest('div');
  if (!block) throw new Error(`Блок метрики «${label}» не найден`);
  return block.querySelector('span')?.textContent?.trim() ?? '';
}


function cardOf(title: string): HTMLElement {
  const card = screen.getByText(title).closest<HTMLElement>('div.rounded-lg');
  if (!card) throw new Error(`Карточка «${title}» не найдена`);
  return card;
}


function progressWith(over: Partial<ProgressSnapshot> = {}): ProgressSnapshot {
  return {
    trainingDays30: 18,
    positions30: 34,
    streak: 3,
    trainingRating: 1500,
    ratedPositionsCount: 2,
    masteredCount: 12,
    dueReviewCount: 0,
    duePlayNowCount: 0,
    learningPlayNowCount: 0,
    dueCount: 0,
    learningCount: 0,
    learningQueue: [],
    history: [
      { date: '2026-09-13', ratingBefore: 1488, ratingAfter: 1494, delta: 6, ratedPositions: 4 },
      { date: '2026-09-14', ratingBefore: 1494, ratingAfter: 1500, delta: 6, ratedPositions: 5 },
    ],
    ...over,
  };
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


async function openStats() {
  await renderApp(ROUTES.stats);
  await screen.findByText(STR.stats.title);
}

describe('Статистика: показатели', () => {
  it('показывает метрики из прогресса и график рейтинга', async () => {
    
    server.use(http.get('/api/v1/progress', () => HttpResponse.json(progressWith())));

    
    await openStats();

    
    expect(await screen.findByText(STR.stats.labels.trainingRating)).toBeInTheDocument();
    expect(metric(STR.stats.labels.streak)).toBe('3');
    expect(metric(STR.stats.labels.days30)).toBe('18');
    expect(metric(STR.stats.labels.positions30)).toBe('34');
    expect(metric(STR.stats.labels.mastered)).toBe('12');
    
    
    const chart = screen.getByRole('group', { name: STR.stats.chartAria });
    expect(chart.querySelector('path.text-accent-text')).not.toBeNull();
    expect(within(chart).getAllByText('1500').length).toBeGreaterThan(0);
  });

  it('пока прогресс грузится, видно ожидание, а не формы блоков', async () => {
    
    server.use(
      http.get('/api/v1/progress', async () => {
        await delay(200);
        return HttpResponse.json(progressWith());
      }),
    );

    
    await renderApp(ROUTES.stats);

    
    
    const statuses = await screen.findAllByRole('status');
    expect(statuses[0]).toHaveTextContent(STR.common.loading);

    
    const queue = cardOf(STR.stats.queueTitle);
    expect(queue.querySelectorAll('li')).toHaveLength(0);
  });

  it('одна точка истории — не график: объясняем, что линия появится позже', async () => {
    
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json(progressWith({ history: [progressWith().history[0]!] })),
      ),
    );

    
    await openStats();

    
    expect(await screen.findByText(STR.stats.ratingEmpty)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: STR.stats.chartAria })).not.toBeInTheDocument();
  });

  it('сбой прогресса объясняется, а не показывает нули', async () => {
    
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await openStats();

    
    expect((await screen.findAllByText(STR.stats.errorLoad)).length).toBeGreaterThan(0);
  });

  it('сбой блока даёт выход: повтор возвращает данные', async () => {
    
    let attempts = 0;
    server.use(
      http.get('/api/v1/progress', () => {
        attempts += 1;
        if (attempts === 1) {
          return HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST });
        }
        return HttpResponse.json(progressWith());
      }),
    );
    await openStats();

    
    const retries = await screen.findAllByRole('button', { name: STR.common.retry });
    expect(retries.length).toBeGreaterThan(0);

    
    await userEvent.click(retries[0]!);

    
    expect(await screen.findByText(STR.stats.labels.streak)).toBeInTheDocument();
    await waitFor(() => expect(attempts).toBeGreaterThan(1));
  });

  it('кривые по типам показываем только там, где есть динамика', async () => {
    
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json(
          progressWith({
            categories: [
              { category: 'TACTICS', history: progressWith().history },
              { category: 'ENDGAME', history: [progressWith().history[0]!] },
            ],
          }),
        ),
      ),
    );

    
    await openStats();

    
    expect(await screen.findByText(STR.session.categoryLabels.TACTICS)).toBeInTheDocument();
    const card = cardOf(STR.stats.categoriesTitle);
    expect(within(card).queryByText(STR.session.categoryLabels.ENDGAME)).not.toBeInTheDocument();
  });
});

describe('Статистика: неделя и режимы', () => {
  it('недельный итог считает доли попыток: решённые и самостоятельные', async () => {
    
    const weekly = weeklyWith();
    server.use(http.get('/api/v1/progress/weekly-review', () => HttpResponse.json(weekly)));

    
    await openStats();

    
    expect(await screen.findByText(STR.weekly.title)).toBeInTheDocument();
    expect(metric(STR.weekly.trainingDays)).toBe(`${weekly.trainingDays}`);
    expect(metric(STR.weekly.positionsDone)).toBe(`${weekly.positionsAttempted}`);
    expect(metric(STR.weekly.solvedPercent)).toBe('100%');
    expect(metric(STR.weekly.independentPercent)).toBe('78%');
    
    expect(screen.queryByRole('link', { name: STR.weekly.toStats })).not.toBeInTheDocument();
  });

  it('доля решённых не превышает 100 %, даже если счётчики спорят', async () => {
    
    server.use(
      http.get('/api/v1/progress/weekly-review', () =>
        HttpResponse.json(
          weeklyWith({
            positionsAttempted: 10,
            independent: 8,
            withError: 3,
            withHelp: 3,
          }),
        ),
      ),
    );

    
    await openStats();

    
    expect(await screen.findByText(STR.weekly.title)).toBeInTheDocument();
    expect(metric(STR.weekly.solvedPercent)).toBe('100%');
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

    
    await openStats();

    
    expect(await screen.findByText(STR.weekly.empty)).toBeInTheDocument();
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
  });

  it('сбой недельного итога не гасит страницу', async () => {
    
    server.use(
      http.get('/api/v1/progress/weekly-review', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await openStats();

    
    expect(await screen.findByText(STR.weekly.error)).toBeInTheDocument();
    expect(metric(STR.stats.labels.streak)).toBe('3');
  });

  it('точность режимов приходит из профиля, а без попыток пишет «нет попыток»', async () => {
    
    recordDrillAttempt(PERSONAS.lite.userId, 'd1000000-0000-4000-8000-000000000001', {
      correct: true,
    });

    
    await openStats();

    
    expect(await screen.findByText(STR.stats.modesTitle)).toBeInTheDocument();
    const card = cardOf(STR.stats.modesTitle);
    const intuition = within(card).getByText(STR.drills.kinds.INTUITION).closest('div');
    expect(intuition).toHaveTextContent(`${STR.drills.solved} 1 ${STR.drills.ofTotal} 1`);
    expect(intuition).toHaveTextContent('100%');

    
    const quiet = within(card).getByText(STR.drills.kinds.QUIET).closest('div');
    expect(quiet).toHaveTextContent(STR.drills.noAttempts);
    expect(quiet).not.toHaveTextContent('0%');

    
    expect(screen.getByText(STR.stats.puzzleTitle)).toBeInTheDocument();
  });

  it('недоступный профиль не ломает приложение: экран ошибки с повтором', async () => {
    
    server.use(
      http.get('/api/v1/profile', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await renderApp(ROUTES.stats);

    
    expect(await screen.findByText(STR.access.errorTitle)).toBeInTheDocument();

    
    server.resetHandlers();
    await userEvent.click(screen.getByRole('button', { name: STR.access.errorCta }));

    
    await waitFor(() => expect(screen.getByText(STR.stats.title)).toBeInTheDocument());
    expect(metric(STR.stats.labels.streak)).toBe('3');
  });
});
