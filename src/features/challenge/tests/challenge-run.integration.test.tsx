import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, delay, http } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/routes';
import { submitChallengeAttempt } from '@/mocks/state/challenge';
import { TWO_MATE_CARD } from '@/mocks/state/puzzles';
import { longDate } from '@/lib/format-date';
import { todayIsoDate } from '@/lib/today-iso';
import { TASK_ACTIONS } from '@/features/task-actions/constants';
import { PERSONAS } from '@/test/personas';
import { nestedCards } from '@/test/nested-cards';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import {
  CHALLENGE_MAX_ERRORS,
  challengeRules,
  progressItemLabel,
  scoreLabel,
} from '@/features/challenge/constants';




const MOCK_TIME_LIMIT_SECONDS = 600;


const RESULT_PAUSE_MS = 1000;


const SUBMIT_DELAY_MS = 3000;


const WRONG_MOVES = [
  ['f7', 'f6'],
  ['a1', 'a2'],
  ['h2', 'h3'],
] as const;


const SET_SIZE = 5;

async function advanceTimers(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}

function playMove(from: string, to: string) {
  clickSquare(from);
  clickSquare(to);
}


function expectScore(correct: number, errors: number) {
  expect(screen.getByRole('status', { name: scoreLabel(correct, errors) })).toBeInTheDocument();
}


function progressList(): HTMLElement {
  return screen.getByRole('list', { name: STR.challenge.progressLabel });
}


async function startRun() {
  const startButton = await screen.findByRole('button', { name: STR.challenge.start });
  
  expect(screen.getByText(challengeRules())).toBeInTheDocument();
  fireEvent.click(startButton);
}


async function playThreeWrongMoves() {
  playMove(...WRONG_MOVES[0]);
  await advanceTimers(RESULT_PAUSE_MS);

  playMove(...WRONG_MOVES[1]);
  await advanceTimers(RESULT_PAUSE_MS);

  playMove(...WRONG_MOVES[2]);
  await advanceTimers(RESULT_PAUSE_MS);
}

afterEach(() => {
  vi.useRealTimers();
});

describe('Челлендж: прохождение', () => {
  it('засчитывает верный ход и увеличивает счёт', async () => {
    
    await renderApp(ROUTES.challenge);
    await startRun();

    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();

    
    playMove('f7', 'g7');

    
    const announced = screen.getAllByRole('status').map((element) => element.textContent ?? '');
    expect(announced).toContain(STR.challenge.correctText);
    expectScore(1, 0);

    
    const badge = document.querySelector('[data-piece-badge]');
    expect(badge).not.toBeNull();
    expect(badge?.getAttribute('title')).toBe(STR.board.moveCorrect);
    expect(badge?.className).toContain('bg-good');

    
    
    const turnHints = [STR.board.turnWhite, STR.board.turnBlack].filter(
      (text) => screen.queryByText(text) !== null,
    );
    expect(turnHints).toHaveLength(0);
    const verdict = screen.getByText(STR.challenge.correctText);
    expect(verdict.closest('[data-play-meta]')).not.toBeNull();
  });

  it('в прогоне нет панели ходов и перемотки: список ходов не мешает решать', async () => {
    
    await renderApp(ROUTES.challenge);
    await startRun();
    playMove('f7', 'g7');

    
    
    
    expect(document.querySelector('[data-move-list]')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameHistory.toStart })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameHistory.toEnd })).not.toBeInTheDocument();

    
    
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByText(STR.challenge.correctText)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.historyViewing)).not.toBeInTheDocument();
  });

  it('прогресс прогона: галочка за верный пазл, крестик за ошибку, будущие — пустые', async () => {
    
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    
    expect(within(progressList()).getAllByRole('listitem')).toHaveLength(SET_SIZE);
    expect(within(progressList()).getByText(progressItemLabel(1, 'current'))).toBeInTheDocument();
    expect(within(progressList()).getByText(progressItemLabel(2, 'pending'))).toBeInTheDocument();

    
    playMove('f7', 'g7');
    await advanceTimers(RESULT_PAUSE_MS);

    
    expect(within(progressList()).getByText(progressItemLabel(1, 'correct'))).toBeInTheDocument();
    expect(within(progressList()).getByText(progressItemLabel(2, 'current'))).toBeInTheDocument();

    
    playMove(...WRONG_MOVES[1]);
    await advanceTimers(RESULT_PAUSE_MS);

    
    expect(within(progressList()).getByText(progressItemLabel(2, 'wrong'))).toBeInTheDocument();
    expect(within(progressList()).getByText(progressItemLabel(3, 'current'))).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('на неверный ход показывает ошибку и верный ход', async () => {
    
    await renderApp(ROUTES.challenge);
    await startRun();

    
    playMove('f7', 'f6');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.challenge.wrongText);
    expect(screen.getByText(new RegExp(STR.challenge.correctMove))).toHaveTextContent('Qg7#');
    expectScore(0, 1);
  });

  it('пропуск — ошибка: счёт ошибок растёт, пазл в ленте отмечен ошибкой', async () => {
    
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    fireEvent.click(screen.getByRole('button', { name: TASK_ACTIONS.skip }));

    
    
    expect(screen.getByRole('alert')).toHaveTextContent(STR.challenge.wrongText);
    expect(screen.getByText(new RegExp(STR.challenge.correctMove))).toHaveTextContent('Qg7#');
    expectScore(0, 1);

    
    await advanceTimers(RESULT_PAUSE_MS);

    
    expect(within(progressList()).getByText(progressItemLabel(1, 'wrong'))).toBeInTheDocument();
    expect(within(progressList()).getByText(progressItemLabel(2, 'current'))).toBeInTheDocument();
  });

  it('завершает прогон на третьей ошибке и открывает разбор сыгранных пазлов', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    playMove(...WRONG_MOVES[0]);
    await advanceTimers(RESULT_PAUSE_MS);

    playMove(...WRONG_MOVES[1]);

    
    expect(screen.getByText(STR.challenge.errorsWarning)).toBeInTheDocument();
    expectScore(0, CHALLENGE_MAX_ERRORS - 1);
    expect(screen.getByText(STR.challenge.wrongText)).toBeInTheDocument();

    await advanceTimers(RESULT_PAUSE_MS);

    
    playMove(...WRONG_MOVES[2]);
    await advanceTimers(RESULT_PAUSE_MS);
    vi.useRealTimers();

    
    expect(await screen.findByText(STR.challenge.finishTitle)).toBeInTheDocument();
    
    expect(
      screen.getByRole('heading', { name: STR.challenge.finishTitle, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.reasonErrors)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.challenge.reviewTitle })).toBeInTheDocument();
    expect(screen.getAllByText(STR.challenge.wrongLabel)).toHaveLength(CHALLENGE_MAX_ERRORS);
    expect(screen.getByText(`${STR.challenge.puzzle} 1`)).toBeInTheDocument();
    
    
    expect(nestedCards()).toEqual([]);

    
    
    
    const analyzeLinks = screen.getAllByRole('link', {
      name: new RegExp(STR.analysisBoard.openInAnalysis),
    });
    expect(analyzeLinks).toHaveLength(CHALLENGE_MAX_ERRORS);
    const target = new URL(String(analyzeLinks[0]?.getAttribute('href')), window.location.origin);
    expect(target.pathname).toBe(ROUTES.analysis);
    expect(target.searchParams.has('pgn')).toBe(false);
    expect(target.searchParams.get('fen')).not.toBe('');
    
    
    expect(target.searchParams.get('orientation')).toMatch(/^(white|black)$/);
  });

  it('таймер идёт на весь челлендж, а не начинает отсчёт на каждом пазле', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    const timer = () => screen.getByRole('timer');
    
    const secondsOf = (): number => {
      const match = /(\d{2}):(\d{2})/.exec(timer().textContent ?? '');
      if (!match) throw new Error(`В таймере нет времени: ${timer().textContent}`);
      return Number(match[1]) * 60 + Number(match[2]);
    };

    
    await advanceTimers(60_000);
    const afterFirstMinute = secondsOf();
    expect(afterFirstMinute).toBe(MOCK_TIME_LIMIT_SECONDS - 60);

    
    playMove('f7', 'g7');
    await advanceTimers(RESULT_PAUSE_MS);

    
    
    expect(secondsOf()).toBeLessThan(afterFirstMinute);
    expect(secondsOf()).toBe(MOCK_TIME_LIMIT_SECONDS - 61);
  });

  it('завершает прогон по истечении лимита времени', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    
    expect(
      screen.getByRole('timer', { name: new RegExp(`^${STR.challenge.timeLeft}`) }),
    ).toBeInTheDocument();

    
    await advanceTimers(MOCK_TIME_LIMIT_SECONDS * 1000);
    vi.useRealTimers();

    
    expect(await screen.findByText(STR.challenge.finishTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.reasonTime)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: STR.challenge.reviewTitle }),
    ).not.toBeInTheDocument();
  });

  it('последние полминуты подписаны словами, а не только цветом', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    await advanceTimers((MOCK_TIME_LIMIT_SECONDS - 21) * 1000);

    
    expect(
      screen.getByRole('timer', { name: new RegExp(`^${STR.challenge.timeLow}`) }),
    ).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.timeLow)).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('выход из прогона ведёт на главную и не отправляет сдачу', async () => {
    
    const submits: unknown[] = [];
    server.use(
      http.post('/api/v1/challenge/submit', async ({ request }) => {
        submits.push(await request.json());
        return HttpResponse.json(
          submitChallengeAttempt(PERSONAS.lite.userId, {
            correct: 0,
            errors: 0,
            timeSpentSeconds: 1,
          }),
        );
      }),
    );
    await renderApp(ROUTES.challenge);
    await startRun();

    
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.exitLabel }));

    
    expect(
      await screen.findByRole('heading', { level: 1, name: STR.nav.home }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.challenge.start })).toBeNull();
    expect(submits).toHaveLength(0);
  });

  it('кнопка «Завершить» сдаёт текущий счёт и показывает итог', async () => {
    
    await renderApp(ROUTES.challenge);
    await startRun();

    
    fireEvent.click(screen.getByRole('button', { name: TASK_ACTIONS.finish }));

    
    expect(await screen.findByText(STR.challenge.finishTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.reasonManual)).toBeInTheDocument();
  });

  it('вход в челлендж: доска и панель стоят, информация о режиме — в слое', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.challenge);

    
    
    const dialog = await screen.findByRole('dialog');
    expect(document.querySelector('[data-board]')).not.toBeNull();
    expect(document.querySelector('[data-play-panel]')).not.toBeNull();

    
    expect(within(dialog).getByText(challengeRules())).toBeInTheDocument();
    expect(
      within(dialog).getByRole('list', { name: STR.challenge.leaderboardTitle }),
    ).toBeInTheDocument();

    
    await user.click(within(dialog).getByRole('button', { name: STR.common.close }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('[data-board]')).not.toBeNull();
    expect(screen.getByRole('button', { name: STR.challenge.introOpen })).toBeInTheDocument();
  });

  it('засчитывает любой мат, даже если его нет в линии решения (правило Lichess)', async () => {
    
    
    
    
    server.use(
      http.get('/api/v1/challenge', () =>
        HttpResponse.json({
          date: '2026-02-01',
          puzzles: [TWO_MATE_CARD],
          timeLimitSeconds: 600,
        }),
      ),
    );
    await renderApp(ROUTES.challenge);
    await startRun();

    
    const meta = screen
      .getByText(new RegExp(`^${STR.challenge.puzzle} 1 ${STR.challenge.puzzleOf} `))
      .closest('p');
    expect(meta).not.toHaveTextContent(TWO_MATE_CARD.puzzleId);
    expect(meta).not.toHaveTextContent(String(TWO_MATE_CARD.rating));

    
    
    const layout = document.querySelector('[data-play-layout]');
    const boardCell = document.querySelector('[data-play-board]');
    expect(meta?.closest('[data-play-meta]')).not.toBeNull();
    const timer = screen.getByRole('timer', { name: new RegExp(`^${STR.challenge.timeLeft}`) });
    const score = screen.getByLabelText(scoreLabel(0, 0));
    expect(layout).toContainElement(timer);
    expect(layout).toContainElement(score);
    expect(boardCell).not.toContainElement(timer);
    expect(boardCell).not.toContainElement(score);

    
    playMove('b2', 'b8');

    
    expect(await screen.findByText(STR.challenge.correctText)).toBeInTheDocument();
    expectScore(1, 0);

    
    expect(await screen.findByText(STR.challenge.finishTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.reasonEnd)).toBeInTheDocument();
  });
});

describe('Челлендж: интро', () => {
  it('называет числа словами и даёт одно главное действие', async () => {
    
    await renderApp(ROUTES.challenge);

    
    
    expect(await screen.findByText(STR.challenge.limit)).toBeInTheDocument();
    
    expect(screen.getByText(challengeRules())).toBeInTheDocument();
    
    expect(screen.getByRole('button', { name: STR.challenge.start })).toBeInTheDocument();
  });

  it('называет дату челленджа: играешь день, а не безымянный сет', async () => {
    
    await renderApp(ROUTES.challenge);

    
    
    const dates = await screen.findAllByText(longDate(todayIsoDate(), STR.date.months));
    expect(dates.length).toBeGreaterThan(0);
  });

  it('лидерборд объясняет зачёт места и расшифровывает строку словами', async () => {
    
    await renderApp(ROUTES.challenge);

    
    expect(await screen.findByText(STR.challenge.leaderboardHint)).toBeInTheDocument();

    
    
    const row = screen.getByText('Алексей').closest('li')!;
    expect(row).toHaveTextContent(`${STR.challenge.runSolved} 8 ${STR.challenge.outOf} 8`);
    expect(row).toHaveTextContent(`${STR.challenge.runErrors} 0`);
    expect(row).toHaveTextContent(`${STR.challenge.timeText} 01:34`);

    
    
    expect(row.className).not.toMatch(/(^|\s)border(\s|$)/);
    expect(row.className).toContain('bg-surface-2');
    expect(nestedCards()).toEqual([]);
  });
});

describe('Челлендж: состояния поверхности', () => {
  it('пустой сет не предлагает старт: говорим, что дня нет', async () => {
    
    server.use(
      http.get('/api/v1/challenge', () =>
        HttpResponse.json({ date: '2026-02-02', puzzles: [], timeLimitSeconds: 180 }),
      ),
    );

    
    await renderApp(ROUTES.challenge);

    
    
    expect(await screen.findByText(STR.challenge.noneToday)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.challenge.start })).not.toBeInTheDocument();
  });

  it('пока сдача уходит на сервер, прогон говорит об этом', async () => {
    
    server.use(
      http.post('/api/v1/challenge/submit', async () => {
        await delay(SUBMIT_DELAY_MS);
        return HttpResponse.json({
          id: 'attempt-1',
          date: '2026-02-03',
          correct: 0,
          errors: CHALLENGE_MAX_ERRORS,
          timeSpentSeconds: 3,
        });
      }),
    );
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    await playThreeWrongMoves();

    
    expect(screen.getByText(STR.challenge.sending)).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('упавший лидерборд говорит о себе, а не висит на «загрузке»', async () => {
    
    server.use(
      http.get('/api/v1/challenge/leaderboard', () =>
        HttpResponse.json({ message: 'leaderboard is down' }, { status: 500 }),
      ),
    );

    
    await renderApp(ROUTES.challenge);

    
    expect(await screen.findByText(STR.challenge.leaderboardError)).toBeInTheDocument();

    
    server.use(
      http.get('/api/v1/challenge/leaderboard', () =>
        HttpResponse.json([
          {
            userId: 'bbbbbbbb-0000-4000-8000-000000000009',
            displayName: 'Алексей',
            correct: 1,
            errors: 0,
            timeSpentSeconds: 10,
            rank: 1,
          },
        ]),
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: STR.common.retry }));

    
    expect(await screen.findByText('Алексей')).toBeInTheDocument();
    expect(screen.queryByText(STR.challenge.leaderboardError)).not.toBeInTheDocument();
  });

  it('сбой загрузки сета даёт повтор запроса, а не только «попробуй позже»', async () => {
    
    server.use(
      http.get('/api/v1/challenge', () =>
        HttpResponse.json({ message: 'set is down' }, { status: 500 }),
      ),
    );

    
    await renderApp(ROUTES.challenge);

    
    expect(await screen.findByText(STR.challenge.error)).toBeInTheDocument();

    
    server.use(
      http.get('/api/v1/challenge', () =>
        HttpResponse.json({ date: '2026-02-06', puzzles: [TWO_MATE_CARD], timeLimitSeconds: 600 }),
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: STR.common.retry }));

    
    expect(await screen.findByRole('button', { name: STR.challenge.start })).toBeInTheDocument();
    expect(screen.queryByText(STR.challenge.error)).not.toBeInTheDocument();
  });
});

describe('Челлендж: доступ и повтор', () => {
  it('повтор разрешён: сдача поверх прежней попытки принята и даёт итог прогона', async () => {
    
    
    
    submitChallengeAttempt(PERSONAS.lite.userId, {
      correct: 7,
      errors: 2,
      timeSpentSeconds: 120,
    });
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    await playThreeWrongMoves();
    vi.useRealTimers();

    
    
    expect(await screen.findByText(STR.challenge.finishTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.repeatHint)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('сам признак «уже сдано» клиент не выводит — и блокировать повтор нечем', async () => {
    
    submitChallengeAttempt(PERSONAS.lite.userId, {
      correct: 7,
      errors: 2,
      timeSpentSeconds: 120,
    });

    
    await renderApp(ROUTES.challenge);

    
    
    expect(await screen.findByRole('button', { name: STR.challenge.start })).toBeInTheDocument();
    expect(screen.getByText(challengeRules())).toBeInTheDocument();
  });

  it('при сбое отправки говорит об этом и повторяет сдачу по кнопке', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    server.use(
      http.post('/api/v1/challenge/submit', () =>
        HttpResponse.json({ message: 'server is down' }, { status: 500 }),
      ),
    );
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    await playThreeWrongMoves();
    vi.useRealTimers();

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.challenge.sendError);
    expect(screen.getByText(STR.challenge.reasonErrors)).toBeInTheDocument();
    expect(screen.getByText(STR.common.retry)).toBeInTheDocument();

    
    server.resetHandlers();
    fireEvent.click(screen.getByRole('button', { name: STR.common.retry }));

    
    await waitFor(() =>
      expect(screen.queryByText(STR.challenge.sendError)).not.toBeInTheDocument(),
    );
    expect(screen.getByText(STR.challenge.repeatHint)).toBeInTheDocument();
  });

  it('повторная отправка не прячет числа прогона и говорит о запросе голосом', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    server.use(
      http.post('/api/v1/challenge/submit', () =>
        HttpResponse.json({ message: 'down' }, { status: 500 }),
      ),
    );
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));
    await playThreeWrongMoves();
    vi.useRealTimers();
    await screen.findByRole('alert');

    
    server.use(
      http.post('/api/v1/challenge/submit', async () => {
        await delay(SUBMIT_DELAY_MS);
        return HttpResponse.json({
          id: 'attempt-1',
          date: '2026-02-03',
          correct: 0,
          errors: CHALLENGE_MAX_ERRORS,
          timeSpentSeconds: 3,
        });
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: STR.common.retry }));

    
    
    expect(screen.getByRole('status')).toHaveTextContent(STR.challenge.sending);
    expect(screen.getByText(STR.challenge.reasonErrors)).toBeInTheDocument();
    
    expect(
      screen.getByText(pluralForm(CHALLENGE_MAX_ERRORS, STR.challenge.errorForms)),
    ).toBeInTheDocument();
    expect(screen.queryByText(STR.challenge.sendError)).not.toBeInTheDocument();
  });

  it('на FREE ни сета, ни лидерборда: только плашка и запросов ноль', async () => {
    
    const requests = watchRequests(['/challenge']);

    
    await renderApp(ROUTES.challenge, { as: 'free' });

    
    expect(await screen.findByText(STR.access.paidAreaText)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    expect(screen.queryByRole('button', { name: new RegExp(STR.challenge.start) })).toBeNull();

    
    expect(requests.seen).toEqual([]);
    requests.stop();
  });
});
