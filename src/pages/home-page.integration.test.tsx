import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import { getDailyPlan } from '@/mocks/state/plan';
import { longDate } from '@/lib/format-date';
import { todayIsoDate } from '@/lib/today-iso';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { ROUTES } from '@/routes';




function closedPlan(): DailyPlan {
  const plan = getDailyPlan(PERSONAS.lite.userId);
  return {
    ...plan,
    done: plan.plannedCount,
    progressPercent: 100,
    completedPositionIds: plan.blocks.flatMap((block) => block.positionIds),
    blocks: plan.blocks.map((block) => ({
      ...block,
      done: block.coreCount,
      completedPositionIds: block.positionIds,
    })),
  };
}


function stubPlan(plan: DailyPlan) {
  server.use(http.get('/api/v1/plans/daily', () => HttpResponse.json(plan)));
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
