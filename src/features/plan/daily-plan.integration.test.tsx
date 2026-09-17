import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { SessionAttempt } from '@/api/session';
import { HTTP_STATUS } from '@/constants';
import { DEMO_POSITIONS } from '@/mocks/data/positions';
import { longDate } from '@/lib/format-date';
import { ROUTES } from '@/routes';
import { playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';



const DAILY = STR.daily;
const TASK = DEMO_POSITIONS[0] as { id: string; questionTitle: string };


function todayIso(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}


async function openTrainer() {
  const themeId = 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2cd';
  await renderApp(`${ROUTES.trainingRoom}?mode=daily&themeId=${themeId}`);
  await screen.findByText(TASK.questionTitle);
}


function captureAttempt(): { current: SessionAttempt | null } {
  const captured = { current: null as SessionAttempt | null };
  server.use(
    http.post('/api/v1/attempts', async ({ request }) => {
      captured.current = (await request.json()) as SessionAttempt;
      return HttpResponse.json({});
    }),
  );
  return captured;
}

describe('План дня: оглавление на главной', () => {
  it('показывает день, темы с квотами, итог дня и ведёт в тренер темы', async () => {
    
    await renderApp(ROUTES.home);
    await screen.findByText(STR.home.planTitle);

    
    
    expect(screen.getByRole('heading', { name: STR.home.title })).toBeInTheDocument();
    expect(await screen.findByText(longDate(todayIso(), STR.date.months))).toBeInTheDocument();
    expect(screen.getByText(STR.onboarding.budgetOptions.M30_45)).toBeInTheDocument();

    
    const themeLink = await screen.findByRole('link', { name: 'Тактика' });
    expect(themeLink).toHaveTextContent('0/1');
    expect(screen.getByText(/^0\/\d+ позиций$/)).toBeInTheDocument();

    
    await userEvent.setup().click(themeLink);

    
    expect(await screen.findByText(TASK.questionTitle)).toBeInTheDocument();
  });
});

describe('План дня: тренер темы', () => {
  it('решение отправляет попытку и обновляет план', async () => {
    
    const attempt = captureAttempt();
    const user = userEvent.setup();
    await openTrainer();

    
    await playMoveAndWait('f7', 'g7');
    expect(await screen.findByText(STR.session.solvedText)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: STR.session.next }));

    
    await waitFor(() => expect(attempt.current).not.toBeNull());
    expect(attempt.current).toMatchObject({
      positionId: TASK.id,
      result: 'SOLVED',
      hadError: false,
    });

    
    expect(await screen.findByText(DAILY.sentText)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: DAILY.nextTask }));
    expect(await screen.findByText(TASK.questionTitle)).toBeInTheDocument();
  });

  it('исчерпанная квота объясняется, а не выглядит ошибкой', async () => {
    
    server.use(
      http.get('/api/v1/tasks/next', () =>
        HttpResponse.json({ detail: 'Quota done' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );

    
    await renderApp(`${ROUTES.trainingRoom}?mode=daily&themeId=tactics`);

    
    expect(await screen.findByRole('alert')).toHaveTextContent(DAILY.themeDone);
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: DAILY.backToPlan })).toBeInTheDocument();
  });

  it('сбой отправки попытки не молчит', async () => {
    
    server.use(
      http.post('/api/v1/attempts', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: HTTP_STATUS.BAD_REQUEST }),
      ),
    );
    await openTrainer();

    
    await playMoveAndWait('f7', 'g7');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: STR.session.next }));

    
    expect(await screen.findByText(DAILY.attemptError)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: DAILY.nextTask })).toBeInTheDocument();
  });

  it('без темы тренер просит выбрать тему из плана', async () => {
    
    await renderApp(`${ROUTES.trainingRoom}?mode=daily`);

    
    expect(await screen.findByText(DAILY.missing)).toBeInTheDocument();
    expect(screen.queryByText(TASK.questionTitle)).not.toBeInTheDocument();
  });
});
