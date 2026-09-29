import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import { getDailyPlan } from '@/mocks/state/plan';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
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
});
