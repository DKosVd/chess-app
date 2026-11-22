import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { DailyPlan } from '@/api/daily-plan';
import type { SessionAttempt } from '@/api/session';
import { DEMO_POSITION_COMMENT, DEMO_POSITIONS } from '@/mocks/data/positions';
import { getDailyPlan, recordPlanAttempt } from '@/mocks/state/plan';
import { longDate } from '@/lib/format-date';
import { ROUTES } from '@/routes';
import { playMoveAndWait } from '@/test/board';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { themeHref, themeTaskHref } from '@/features/plan/constants';

const playOutcome = vi.hoisted(() => vi.fn());
vi.mock('@/features/board/hooks/use-outcome-sound', () => ({
  useOutcomeSound: () => playOutcome,
}));



const DAILY = STR.daily;

const EXIT = DAILY.backToTasks;

const THEME_ID = 'eb06fdc1-7c77-49bd-b71c-627ae3c7a2cd';
const TASK = DEMO_POSITIONS[0] as { id: string; questionTitle: string };
const NEXT_TASK = DEMO_POSITIONS[1] as { id: string; questionTitle: string };


function todayIso(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}


async function openTheme() {
  await renderApp(themeHref(THEME_ID));
  await screen.findByText(TASK.questionTitle);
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


function planWithClosedTheme(): DailyPlan {
  const plan = getDailyPlan(PERSONAS.lite.userId);
  return {
    ...plan,
    blocks: (plan.blocks ?? []).map((block) => ({
      ...block,
      done: block.coreCount,
      completedPositionIds: block.positionIds ?? [],
    })),
  };
}


function expectDayCounter(done: number, total: number) {
  expect(screen.getByText(`${done} ${DAILY.ofTotal} ${total}`)).toBeInTheDocument();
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

describe('План дня: оглавление на главной', () => {
  it('ведёт в тему дня: там все её задачи со статусами и «Начать»', async () => {
    
    await renderApp(ROUTES.home);
    await screen.findByText(STR.home.planTitle);

    
    
    expect(
      screen.getByRole('heading', { name: new RegExp(STR.home.title, 'i') }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(longDate(todayIso(), STR.date.months), { exact: false }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(STR.onboarding.budgetOptions.M30_45, { exact: false }),
    ).toBeInTheDocument();

    
    
    const themeLink = await screen.findByRole('link', { name: 'Тактика' });
    expect(themeLink).toHaveTextContent('0/2');
    expect(themeLink).toHaveAttribute('href', themeHref(THEME_ID));
    
    expect(screen.getByText(/^Осталось 2 позиции$/)).toBeInTheDocument();

    
    await userEvent.setup().click(themeLink);

    
    
    
    
    expect(await screen.findByText(TASK.questionTitle)).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText(DAILY.notSolved)).toHaveLength(2));
    expect(screen.getByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(screen.queryByText(DAILY.solvedToday)).not.toBeInTheDocument();
    expectDayCounter(0, 2);
    expect(screen.getByRole('button', { name: DAILY.startTasks })).toBeInTheDocument();

    
    
    for (const title of [TASK.questionTitle, NEXT_TASK.questionTitle]) {
      const card = screen.getByText(title).closest('li');
      expect(card?.querySelector('img')).not.toBeNull();
      expect(card?.querySelector('img')).toHaveAttribute('width', '240');
    }
  });

  it('«Начать» в карточке плана ведёт в первую категорию с нерешёнными', async () => {
    
    await renderApp(ROUTES.home);
    await screen.findByText(STR.home.planTitle);

    
    const start = await screen.findByRole('link', { name: STR.home.planOpen });
    expect(start).toHaveAttribute('href', themeHref(THEME_ID));
  });
});

describe('Тема дня: список задач', () => {
  it('задача из маршрута открывается сразу, без списка', async () => {
    
    await renderApp(themeTaskHref(THEME_ID, NEXT_TASK.id));

    
    expect(await screen.findByRole('group', { name: STR.board.boardAria })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: NEXT_TASK.questionTitle })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: DAILY.startTasks })).not.toBeInTheDocument();
    expect(screen.queryByText(TASK.questionTitle)).not.toBeInTheDocument();
  });

  it('решённую задачу повторно не играем, но путь в разбор остаётся', async () => {
    
    const plan = getDailyPlan(PERSONAS.lite.userId);
    server.use(
      http.get('/api/v1/plans/daily', () =>
        HttpResponse.json({
          ...plan,
          blocks: (plan.blocks ?? []).map((block) => ({
            ...block,
            done: 1,
            completedPositionIds: [TASK.id],
          })),
        }),
      ),
    );

    
    await openTheme();

    
    expect(screen.getByText(DAILY.playedToday)).toBeInTheDocument();
    expect(screen.getByText(DAILY.notSolved)).toBeInTheDocument();
    expectDayCounter(1, 2);

    
    const analyze = screen.getAllByRole('link', {
      name: new RegExp(STR.analysisBoard.openInAnalysis),
    });
    expect(analyze).toHaveLength(1);
    expect(analyze[0]).toHaveAttribute('href', expect.stringContaining('fen='));

    
    
    expect(
      screen.queryByRole('button', { name: new RegExp(`№1: ${TASK.questionTitle}`) }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: new RegExp(`№2: ${NEXT_TASK.questionTitle}`) }),
    ).toBeInTheDocument();
  });

  it('карточка задачи начинает прогон с неё, а не с первой в списке', async () => {
    
    await openTheme();
    const user = userEvent.setup();

    
    await user.click(
      screen.getByRole('button', { name: `${DAILY.solveTask} №2: ${NEXT_TASK.questionTitle}` }),
    );

    
    
    expect(
      await screen.findByRole('heading', { name: NEXT_TASK.questionTitle, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.queryByText(TASK.questionTitle)).not.toBeInTheDocument();
    
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
  });

  it('когда тема закрыта, «Начать» не предлагаем, а объясняем словами', async () => {
    
    server.use(http.get('/api/v1/plans/daily', () => HttpResponse.json(planWithClosedTheme())));

    
    await openTheme();

    
    expect(screen.queryByRole('button', { name: DAILY.startTasks })).not.toBeInTheDocument();
    expect(screen.getByText(DAILY.themeDone)).toBeInTheDocument();
    expect(screen.getAllByText(DAILY.playedToday)).toHaveLength(2);
    expectDayCounter(2, 2);
  });

  it('ссылка «К плану» — цель пальцем: 44px через `hit-target`', async () => {
    
    await openTheme();

    
    
    
    const back = screen.getByRole('link', { name: DAILY.backToPlan });
    expect(back).toHaveClass('hit-target');
    expect(back).toHaveAttribute('href', ROUTES.home);
  });

  it('тема без задач — спокойный пустой экран, а не ошибка', async () => {
    
    const plan = getDailyPlan(PERSONAS.lite.userId);
    server.use(
      http.get('/api/v1/plans/daily', () =>
        HttpResponse.json({
          ...plan,
          blocks: (plan.blocks ?? []).map((block) => ({
            ...block,
            positionIds: [],
            positions: [],
            coreCount: 0,
            done: 0,
            completedPositionIds: [],
          })),
        }),
      ),
    );

    
    await renderApp(themeHref(THEME_ID));

    
    expect(await screen.findByText(DAILY.themeEmpty)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: DAILY.startTasks })).not.toBeInTheDocument();
  });

  it('чужой темы нет в плане — тупик с двумя выходами', async () => {
    
    await renderApp(themeHref('88888888-8888-4888-8888-888888888888'));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(DAILY.themeNotFound);
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: DAILY.backToPlan })).toBeInTheDocument();
  });

  it('сбой загрузки плана объясняется словами', async () => {
    
    server.use(
      http.get('/api/v1/plans/daily', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: 500 }),
      ),
    );

    
    await renderApp(themeHref(THEME_ID));

    
    expect(await screen.findByRole('alert')).toHaveTextContent(DAILY.errorText);
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
  });
});

describe('Тема дня: прогон нерешённых', () => {
  it('после решения показывает панель движка, весь PGN списком и перемотку', async () => {
    
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));

    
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
    
    
    const moves = document.querySelectorAll('[data-play-panel] [data-node-id]');
    expect(moves.length).toBeGreaterThan(0);

    
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();

    
    const engineToggle = screen.getByRole('switch', { name: STR.analysisEngine.title });
    const panel = document.querySelector('[data-play-panel]');
    const nav = screen.getByRole('button', { name: STR.gameHistory.toEnd });
    expect(panel).not.toBeNull();
    expect(panel?.contains(engineToggle)).toBe(true);
    expect(
      engineToggle.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('решение двигает рейтинг категории — шаг виден рядом с задачей', async () => {
    
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));

    
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(STR.session.solvedText);

    
    
    const label = await screen.findByText(new RegExp(DAILY.ratingChangeLabel));
    const line = label.closest('p');
    expect(line).toHaveTextContent(STR.session.categoryLabels.TACTICS);
    expect(line).toHaveTextContent('+8');
    
    const verdict = screen.getByText(STR.session.solvedText);
    expect(verdict.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('показанное решение — тот же разбор задачи: весь PGN списком и перемотка', async () => {
    
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));

    
    
    
    await screen.findByText(STR.session.revealedText);
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();
    expect(document.querySelectorAll('[data-play-panel] [data-node-id]').length).toBeGreaterThan(0);

    
    
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();
    const back = screen.getByRole('button', { name: STR.gameHistory.prevMove });
    expect(back).toBeEnabled();

    
    const described = () => document.querySelector('[data-board] p')?.textContent ?? '';
    const atEnd = described();
    await user.click(back);
    await waitFor(() => expect(described()).not.toBe(atEnd));

    
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();
  });

  it('показ решения сам записывает задачу: `FAILED` уходит без «Дальше»', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    await screen.findByText(STR.session.revealedText);

    
    
    
    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id, result: 'FAILED' });
  });

  it('«Начать» идёт по задачам подряд: попытка уходит, статус обновляется', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTheme();

    
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    expect(await screen.findByText('1 / 2')).toBeInTheDocument();

    
    await solveTask('f7', 'g7');

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: TASK.id,
      result: 'SOLVED',
      hadError: false,
    });
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(screen.getByText('2 / 2')).toBeInTheDocument();

    
    await solveTask('e2', 'e4');

    
    
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(DAILY.runTitle)).toBeInTheDocument();
    await waitFor(() => expect(attempts.current).toHaveLength(2));
    expect(attempts.current[1]).toMatchObject({ positionId: NEXT_TASK.id, result: 'SOLVED' });

    
    await user.click(within(dialog).getByRole('button', { name: DAILY.backToTasks }));

    
    expect(await screen.findByText(DAILY.themeDone)).toBeInTheDocument();
    expect(screen.getAllByText(DAILY.solvedToday)).toHaveLength(2);
    expectDayCounter(2, 2);
    expect(screen.queryByRole('button', { name: DAILY.startTasks })).not.toBeInTheDocument();
  });

  it('итог прогона: слой с весёлым лицом, если решено больше половины задач', async () => {
    
    captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');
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

  it('итог прогона: лицо задумчивое, если решена половина — порог строгий', async () => {
    
    captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');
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
        if (state.fail) {
          return HttpResponse.json({ detail: 'Internal' }, { status: 500 });
        }
        const body = (await request.json()) as SessionAttempt;
        attempts.current.push(body);
        return HttpResponse.json(recordPlanAttempt(PERSONAS.lite.userId, body));
      }),
    );
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    
    await solveOnly('f7', 'g7');

    
    
    expect(await screen.findByText(DAILY.attemptError)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.session.next })).not.toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    
    state.fail = false;
    await user.click(screen.getByRole('button', { name: STR.common.retry }));

    
    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id });
    await user.click(await screen.findByRole('button', { name: STR.session.next }));
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });

  it('пропущенная задача в списке — «пропущено сегодня», а не «решено»', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    playOutcome.mockClear();
    await user.click(screen.getByRole('button', { name: STR.session.skip }));

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id, result: 'SKIPPED' });
    expect(playOutcome).toHaveBeenCalledWith('loss');
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: EXIT }));

    
    
    expect(await screen.findByText(DAILY.skippedToday)).toBeInTheDocument();
    expect(screen.queryByText(DAILY.solvedToday)).not.toBeInTheDocument();
  });

  it('выход из прогона возвращает к списку задач', async () => {
    
    captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    await user.click(screen.getByRole('button', { name: EXIT }));

    
    expect(await screen.findByRole('button', { name: DAILY.startTasks })).toBeInTheDocument();
    expect(screen.getAllByText(DAILY.notSolved)).toHaveLength(2);
  });

  it('«Показать решение»: запись уходит сама, «Дальше» её не повторяет', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    expect(await screen.findByText(STR.session.revealedText)).toBeInTheDocument();

    
    
    
    const next = screen.getByRole('button', { name: STR.session.next });
    expect(next.closest('[data-play-meta]')).not.toBeNull();
    expect(next.closest('[data-play-panel]')).toBeNull();

    
    
    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({ positionId: TASK.id, result: 'FAILED' });

    await user.click(screen.getByRole('button', { name: STR.session.next }));

    
    expect(await screen.findByText(NEXT_TASK.questionTitle)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });

  it('вторая подсказка: задача больше не засчитана, а решение открывается само', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));

    
    expect(screen.queryByText(STR.session.hintsLimited)).not.toBeInTheDocument();
    
    
    expect(screen.getByRole('button', { name: STR.session.hintWords })).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.session.hintWords }));

    
    expect(await screen.findByText(STR.session.hintsLimited)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.revealedText)).not.toBeInTheDocument();

    
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();
    expect(document.querySelectorAll('[data-play-panel] [data-node-id]').length).toBeGreaterThan(0);

    
    
    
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

  it('выход из прогона не трогает попытки: уход — это шаг назад, а не ответ', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await openTheme();
    await user.click(screen.getByRole('button', { name: DAILY.startTasks }));
    await screen.findByText('1 / 2');

    
    await user.click(screen.getByRole('button', { name: EXIT }));

    
    expect(await screen.findByRole('button', { name: DAILY.startTasks })).toBeInTheDocument();
    expect(attempts.current).toHaveLength(0);
  });
});

describe('Тема дня: адрес и доступ', () => {
  it('старый адрес тренера темы ведёт на страницу темы', async () => {
    
    await renderApp(`${ROUTES.trainingRoom}?mode=daily&themeId=${THEME_ID}`);

    
    await screen.findByText(TASK.questionTitle);
    expect(window.location.pathname).toBe(themeHref(THEME_ID));
  });

  it('адрес плана дня без темы уводит в дриллы, а не в пустоту', async () => {
    
    await renderApp(`${ROUTES.trainingRoom}?mode=daily`);

    
    
    
    expect(await screen.findByRole('heading', { name: STR.drills.title })).toBeInTheDocument();
    expect(screen.queryByText(TASK.questionTitle)).not.toBeInTheDocument();
  });

  it('на FREE темы нет: плашка вместо задач и ни одного запроса к плану', async () => {
    
    const requests = watchRequests(['/plans/daily']);

    
    await renderApp(themeHref(THEME_ID), { as: 'free' });

    
    expect(await screen.findByText(STR.access.paidAreaText)).toBeInTheDocument();
    
    
    expect(
      screen.getByRole('heading', { level: 1, name: STR.access.paidGateTitle }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.queryByText(TASK.questionTitle)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.daily.startTasks })).not.toBeInTheDocument();

    
    expect(requests.seen).toEqual([]);
    requests.stop();
  });
});
