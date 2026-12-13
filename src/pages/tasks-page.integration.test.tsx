import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DailyPlanBlock } from '@/api/daily-plan';
import { getDailyPlan } from '@/mocks/state/plan';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { STR } from '@/ui/strings';


describe('Задания дня', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('LITE видит маршрут плана и квесты', async () => {
    
    const block = getDailyPlan(PERSONAS.lite.userId).blocks?.[0] as DailyPlanBlock;
    const first = block.positions?.[0] as { id: string; questionTitle: string };
    const taskName = `${block.topic}: ${first.questionTitle} — ${STR.home.planStart}`;

    
    await renderApp(ROUTES.tasks);

    
    expect(
      await screen.findByRole('heading', { name: STR.tasks.title, level: 1 }),
    ).toBeInTheDocument();
    const task = await screen.findByRole('link', { name: taskName });
    expect(task).toHaveAttribute('href', `/training-room/task/${first.id}`);
    expect(
      screen.getByRole('heading', { level: 1, name: STR.gamification.day.title }),
    ).toBeInTheDocument();
  });

  it('FREE после триала видит мягкую плашку и не запрашивает план', async () => {
    
    vi.stubEnv('VITE_MOCK_TRIAL', '0');
    const requests = watchRequests(['/plans/daily']);

    try {
      
      await renderApp(ROUTES.tasks, { as: 'free' });

      
      expect(
        await screen.findByRole('heading', { name: STR.gamification.plan.gate.title }),
      ).toBeInTheDocument();
      expect(requests.seen).toEqual([]);
    } finally {
      requests.stop();
    }
  });
});
