import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { SessionAttempt } from '@/api/session';
import { DEMO_POSITION_COMMENT } from '@/mocks/data/positions';
import { getDailyPlan, recordPlanAttempt } from '@/mocks/state/plan';
import { getGamification } from '@/mocks/state/gamification';
import { planTaskHref } from '@/features/plan/constants';
import { ROUTES } from '@/routes';
import { fill } from '@/lib/fill';
import { playMoveAndWait } from '@/test/board';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';

const playOutcome = vi.hoisted(() => vi.fn());
vi.mock('@/features/board/hooks/use-outcome-sound', () => ({
  useOutcomeSound: () => playOutcome,
}));



const DAILY = STR.daily;
const EXIT = DAILY.backToPlan;

const DAY = getDailyPlan(PERSONAS.lite.userId);
const TASK = DAY.blocks?.[0]?.positions?.[0] as { id: string; questionTitle: string };
const NEXT_TASK = DAY.blocks?.[0]?.positions?.[1] as { id: string; questionTitle: string };
const TOTAL = DAY.blocks?.[0]?.positions?.length ?? 0;
const FIRST = `1/${TOTAL}`;
const SHORT_FIRST = '1/2';
const SHORT_SECOND = '2/2';


async function openTask(positionId = TASK.id) {
  await renderApp(planTaskHref(positionId));
  await screen.findByRole('group', { name: STR.board.boardAria });
}


function captureAttempt(): { current: SessionAttempt[] } {
  const captured = { current: [] as SessionAttempt[] };
  server.use(
    http.post('/api/v1/attempts', async ({ request }) => {
      const body = (await request.json()) as SessionAttempt;
      captured.current.push(body);
      return HttpResponse.json(recordPlanAttempt(PERSONAS.lite.userId, body));
    }),
  );
  return captured;
}


async function solveOnly(from: string, to: string) {
  await playMoveAndWait(from, to);
  await screen.findByText(STR.session.solvedText);
}


async function solveTask(from: string, to: string) {
  await solveOnly(from, to);
  const next = await screen.findByRole('button', { name: STR.session.next });
  await userEvent.setup().click(next);
}


function stubShortPlan() {
  const plan = getDailyPlan(PERSONAS.lite.userId);
  const cards = (plan.blocks?.[0]?.positions ?? []).slice(0, 2);
  const ids = cards.map((card) => card.id);
  const blocks = (plan.blocks ?? []).map((block, index) =>
    index === 0
      ? {
          ...block,
          positionIds: ids,
          positions: cards,
          coreCount: ids.length,
          done: 0,
          completedPositionIds: [],
        }
      : block,
  );
  server.use(
    http.get('/api/v1/plans/daily', () =>
      HttpResponse.json({
        ...plan,
        blocks,
        plannedCount: ids.length,
        visiblePositionIds: ids,
        done: 0,
        progressPercent: 0,
        completedPositionIds: [],
      }),
    ),
  );
}

describe('Задача дня: награда', () => {
  it('«Дальше» показывает опыт, начисленный за задачу', async () => {
    await openTask();
    await solveOnly('f7', 'g7');

    const next = await screen.findByRole('button', { name: STR.session.next });
    const reward = fill(STR.taskActions.xpGain, { xp: '10' });
    expect(within(next).getByText(reward)).toBeInTheDocument();
    expect(next).toHaveAccessibleDescription(reward);
  });
});

describe('План дня: вход в задачу', () => {
  it('«Начать» на маршруте ведёт в первую незакрытую задачу', async () => {
    
    await renderApp(ROUTES.home);
    await screen.findByRole('heading', { level: 1, name: STR.nav.home });

    
    const start = await screen.findByRole('link', { name: new RegExp(STR.home.planStart) });
    expect(start).toHaveAttribute('href', planTaskHref(TASK.id));
  });

  it('старый адрес темы уводит на карту дня, а не в 404', async () => {
    
    await renderApp(`${ROUTES.trainingRoom}?mode=daily&themeId=ignored`);

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.home);
  });
});

describe('Задача дня: прямой вход', () => {
  it('открывает выбранную задачу сразу, без списка и выбора темы', async () => {
    
    await renderApp(planTaskHref(NEXT_TASK.id));

    
    expect(await screen.findByRole('group', { name: STR.board.boardAria })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: NEXT_TASK.questionTitle })).toBeInTheDocument();
    expect(screen.queryByText(TASK.questionTitle)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: DAILY.startTasks })).not.toBeInTheDocument();
    
    expect(screen.getByText(`1/${TOTAL - 1}`)).toBeInTheDocument();
  });

  it('задача без плана — тупик с двумя выходами', async () => {
    
    await renderApp(planTaskHref('88888888-8888-4888-8888-888888888888'));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(DAILY.taskNotFound);
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: DAILY.backToPlan })).toBeInTheDocument();
  });

  it('сбой загрузки плана объясняется словами', async () => {
    
    server.use(
      http.get('/api/v1/plans/daily', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: 500 }),
      ),
    );

    
    await renderApp(planTaskHref(TASK.id));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(DAILY.errorText);
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
  });

  it('в триале FREE открывает задачу и запрашивает план', async () => {
    const requests = watchRequests(['/plans/daily']);

    await renderApp(planTaskHref(TASK.id), { as: 'free' });

    expect(await screen.findByRole('group', { name: STR.board.boardAria })).toBeInTheDocument();
    expect(requests.seen.length).toBeGreaterThan(0);
    requests.stop();
  });

  it('на FREE после триала задачи нет: плашка вместо доски и ни одного запроса к плану', async () => {
    
    const snapshot = getGamification(PERSONAS.free.userId);
    server.use(
      http.get('/api/v1/me/gamification', () =>
        HttpResponse.json({
          ...snapshot,
          trial: { active: false, daysUsed: 5, daysTotal: 5, finishedOn: '2026-11-20' },
        }),
      ),
    );
    const requests = watchRequests(['/plans/daily']);

    
    await renderApp(planTaskHref(TASK.id), { as: 'free' });

    
    expect(await screen.findByText(STR.access.paidAreaText)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: STR.access.paidGateTitle }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.queryByRole('group', { name: STR.board.boardAria })).not.toBeInTheDocument();
    expect(requests.seen).toEqual([]);
    requests.stop();
  });
});

describe('Задача дня: прогон', () => {
  it('после решения показывает панель движка, весь PGN списком и перемотку', async () => {
    
    await openTask();

    
    expect(screen.queryByText(DEMO_POSITION_COMMENT)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('switch', { name: STR.analysisEngine.title }),
    ).not.toBeInTheDocument();

    
    playOutcome.mockClear();
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(STR.session.solvedText);
    expect(playOutcome).toHaveBeenCalledWith('win');

    
    expect(document.querySelector('[data-move-note]')).not.toBeNull();
    expect(screen.getByText(DEMO_POSITION_COMMENT)).toBeInTheDocument();
    expect(document.querySelectorAll('[data-play-panel] [data-node-id]').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();
    const engineToggle = screen.getByRole('switch', { name: STR.analysisEngine.title });
    const panel = document.querySelector('[data-play-panel]');
    expect(panel?.contains(engineToggle)).toBe(true);
  });

  it('решение двигает рейтинг категории — шаг виден рядом с задачей', async () => {
    
    await openTask();
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(STR.session.solvedText);

    
    const label = await screen.findByText(new RegExp(DAILY.ratingChangeLabel));
    const line = label.closest('p');
    expect(line).toHaveTextContent(STR.session.categoryLabels.TACTICS);
    expect(line).toHaveTextContent('+8');
    const verdict = screen.getByText(STR.session.solvedText);
    expect(verdict.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('показ решения сам записывает задачу: `FAILED` уходит без «Дальше»', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(FIRST);

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    await screen.findByText(STR.task.panelHintAccent);

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id, result: 'FAILED' });
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();
  });

  it('очередь идёт по задачам подряд, а итог возвращает к плану', async () => {
    
    stubShortPlan();
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(SHORT_FIRST);

    
    await solveTask('f7', 'g7');
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: TASK.id,
      result: 'SOLVED',
      hadError: false,
    });
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(screen.getByText(SHORT_SECOND)).toBeInTheDocument();
    await solveTask('e2', 'e4');

    
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(DAILY.runTitle)).toBeInTheDocument();
    await waitFor(() => expect(attempts.current).toHaveLength(2));
    expect(attempts.current[1]).toMatchObject({ positionId: NEXT_TASK.id, result: 'SOLVED' });

    
    await user.click(within(dialog).getByRole('button', { name: DAILY.backToPlan }));

    
    
    expect(window.location.pathname).toBe(ROUTES.home);
  });

  it('итог прогона: весёлое лицо, если решено больше половины задач', async () => {
    
    stubShortPlan();
    captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(SHORT_FIRST);
    await solveTask('f7', 'g7');
    await screen.findByText(NEXT_TASK.questionTitle);
    await solveTask('e2', 'e4');

    
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('img', { name: DAILY.runFaceHappy })).toBeInTheDocument();
    expect(within(dialog).getByText(DAILY.runLeadAll)).toBeInTheDocument();
    expect(within(dialog).getByText(STR.session.summarySolved)).toBeInTheDocument();

    
    await user.click(within(dialog).getByRole('button', { name: STR.common.close }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText(DAILY.runTitle)).toBeInTheDocument();
  });

  it('итог прогона: задумчивое лицо, если решена половина — порог строгий', async () => {
    
    stubShortPlan();
    captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(SHORT_FIRST);
    await user.click(screen.getByRole('button', { name: STR.session.skip }));
    await screen.findByText(NEXT_TASK.questionTitle);
    await solveTask('e2', 'e4');

    
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('img', { name: DAILY.runFaceThoughtful })).toBeInTheDocument();
    expect(within(dialog).getByText(DAILY.runLeadSome)).toBeInTheDocument();
  });

  it('сбой отправки не теряет попытку: ошибка и «Повторить» рядом', async () => {
    
    const attempts = { current: [] as SessionAttempt[] };
    const state = { fail: true };
    server.use(
      http.post('/api/v1/attempts', async ({ request }) => {
        if (state.fail) return HttpResponse.json({ detail: 'Internal' }, { status: 500 });
        const body = (await request.json()) as SessionAttempt;
        attempts.current.push(body);
        return HttpResponse.json(recordPlanAttempt(PERSONAS.lite.userId, body));
      }),
    );
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(FIRST);

    
    await solveOnly('f7', 'g7');

    
    expect(await screen.findByText(DAILY.attemptError)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.session.next })).not.toBeInTheDocument();
    expect(screen.getByText(FIRST)).toBeInTheDocument();

    
    state.fail = false;
    await user.click(screen.getByRole('button', { name: STR.common.retry }));

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id });
    await user.click(await screen.findByRole('button', { name: STR.session.next }));
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });

  it('пропуск уходит на сервер и ведёт к следующей задаче', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(FIRST);

    
    playOutcome.mockClear();
    await user.click(screen.getByRole('button', { name: STR.session.skip }));

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id, result: 'SKIPPED' });
    expect(playOutcome).toHaveBeenCalledWith('loss');
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
  });

  it('выход из прогона возвращает к плану и не отправляет попытку', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(FIRST);

    
    await user.click(screen.getByRole('button', { name: EXIT }));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe(ROUTES.home);
    expect(attempts.current).toHaveLength(0);
  });

  it('«Показать решение»: запись уходит сама, «Дальше» её не повторяет', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(FIRST);

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    expect(await screen.findByText(STR.task.panelHintAccent)).toBeInTheDocument();

    
    const next = screen.getByRole('button', { name: STR.session.next });
    
    expect(next.closest('[data-task-hero]')).not.toBeNull();
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id, result: 'FAILED' });

    await user.click(screen.getByRole('button', { name: STR.session.next }));
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });

  it('вторая подсказка: задача не засчитана, решение открывается само', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTask();
    await screen.findByText(FIRST);

    
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));
    expect(document.querySelector('[data-task-mascot]')).toBeNull();
    expect(screen.getByRole('button', { name: STR.session.hintWords })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: STR.session.hintWords }));

    
    expect(await screen.findByText(STR.task.panelHintAccent)).toBeInTheDocument();
    expect(document.querySelector('[data-task-mascot="hint"]')).not.toBeNull();
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: TASK.id,
      result: 'FAILED',
      hintPieceUsed: true,
    });
    await user.click(screen.getByRole('button', { name: STR.session.next }));
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });
});

describe('Задача дня: панель по макету', () => {
  it('сверху полоса с возвратом и прогрессом, под ней синяя карточка темы', async () => {
    
    await openTask();
    await screen.findByText(FIRST);

    
    const top = document.querySelector<HTMLElement>('[data-task-top]');
    expect(top).not.toBeNull();
    expect(within(top as HTMLElement).getByText(FIRST)).toBeInTheDocument();
    expect(within(top as HTMLElement).getByRole('button', { name: EXIT })).toBeInTheDocument();

    const hero = document.querySelector<HTMLElement>('[data-task-hero]');
    expect(hero).not.toBeNull();
    expect(within(hero as HTMLElement).getByText(TASK.questionTitle)).toBeInTheDocument();
    expect(within(hero as HTMLElement).getByText(`${DAY.blocks?.[0]?.topic}:`)).toBeInTheDocument();
    expect(
      within(hero as HTMLElement).getByRole('button', { name: STR.taskActions.reveal }),
    ).toBeInTheDocument();

    
    const bottom = document.querySelector<HTMLElement>('[data-task-bottom]');
    expect(bottom).not.toBeNull();
    expect(within(bottom as HTMLElement).getByText(STR.session.hintHighlight)).toBeInTheDocument();
    expect(
      within(bottom as HTMLElement).getByRole('button', { name: STR.gameHistory.toStart }),
    ).toBeInTheDocument();

    
    expect(document.querySelector('[data-task-mascot]')).toBeNull();

    
    await playMoveAndWait('f7', 'g7');

    
    expect(document.querySelector('[data-task-mascot="correct"]')).not.toBeNull();
    expect(screen.getByText(STR.session.solvedText)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: STR.session.next })).toBeInTheDocument();
  });
});
