import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/routes';
import { submitChallengeAttempt } from '@/mocks/state/challenge';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import {
  CHALLENGE_MAX_ERRORS,
  CHALLENGE_TIME_LIMIT_FALLBACK_SECONDS,
  challengeRules,
  scoreLabel,
} from './constants';




const RESULT_PAUSE_MS = 1000;


const WRONG_MOVES = [
  ['f7', 'f6'],
  ['e2', 'e3'],
  ['h1', 'h2'],
] as const;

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
  });

  it('на неверный ход показывает ошибку и верный ход', async () => {
    
    await renderApp(ROUTES.challenge);
    await startRun();

    
    playMove('f7', 'f6');

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.challenge.wrongText);
    expect(screen.getByText(new RegExp(STR.challenge.correctMove))).toHaveTextContent('Qg7#');
    expectScore(0, 1);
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
    expect(screen.getByText(STR.challenge.reasonErrors)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.challenge.reviewTitle })).toBeInTheDocument();
    expect(screen.getAllByText(STR.challenge.wrongLabel)).toHaveLength(CHALLENGE_MAX_ERRORS);
    expect(screen.getByText(`${STR.challenge.puzzle} 1`)).toBeInTheDocument();

    
    
    
    const analyzeLinks = screen.getAllByRole('link', {
      name: new RegExp(STR.analysisBoard.openInAnalysis),
    });
    expect(analyzeLinks).toHaveLength(CHALLENGE_MAX_ERRORS);
    const target = new URL(String(analyzeLinks[0]?.getAttribute('href')), window.location.origin);
    expect(target.pathname).toBe(ROUTES.analysis);
    expect(target.searchParams.has('pgn')).toBe(false);
    expect(target.searchParams.get('fen')).not.toBe('');
  });

  it('завершает прогон по истечении лимита времени', async () => {
    
    await renderApp(ROUTES.challenge);
    await screen.findByRole('button', { name: STR.challenge.start });
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: STR.challenge.start }));

    
    await advanceTimers(CHALLENGE_TIME_LIMIT_FALLBACK_SECONDS * 1000);
    vi.useRealTimers();

    
    expect(await screen.findByText(STR.challenge.finishTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.reasonTime)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: STR.challenge.reviewTitle }),
    ).not.toBeInTheDocument();
  });
});

describe('Челлендж: доступ и повтор', () => {
  it('повтор закрывает сервер: 409 на сдаче даёт «Сегодня уже пройден»', async () => {
    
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

    
    
    expect(await screen.findByText(STR.challenge.alreadyTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.challenge.alreadyText)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('сам признак «уже сдано» клиент не выводит — про запрет скажет сервер', async () => {
    
    submitChallengeAttempt(PERSONAS.lite.userId, {
      correct: 7,
      errors: 2,
      timeSpentSeconds: 120,
    });

    
    await renderApp(ROUTES.challenge);

    
    
    expect(await screen.findByRole('button', { name: STR.challenge.start })).toBeInTheDocument();
    expect(screen.queryByText(STR.challenge.alreadyTitle)).not.toBeInTheDocument();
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
    expect(screen.getByText(STR.challenge.alreadyText)).toBeInTheDocument();
  });

  it('показывает замок на тарифе FREE и не тянет сет', async () => {
    
    await renderApp(ROUTES.challenge, { as: 'free' });

    
    expect(await screen.findByText(STR.access.lockTitle)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: STR.nav.challenge })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toBeInTheDocument();
  });
});
