import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { SessionAttempt } from '@/api/session';
import { DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { DEMO_VIDEO_URL } from '@/mocks/data/videos';
import { playableMediaUrl } from '@/lib/media-url';

import { completeSession, createSession } from '@/mocks/state/sessions';
import { recordPlanAttempt } from '@/mocks/state/plan';
import { submitReviewAttempt } from '@/mocks/state/review';
import { ROUTES } from '@/routes';
import { clickSquare, hasPiece, playMoveAndWait } from '@/test/board';
import { PERSONAS } from '@/test/personas';

import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { videoSrcs } from '@/test/video';
import { expectNoMoveList } from '@/test/move-list';
import { STR } from '@/ui/strings';


const VIDEO_SRC = playableMediaUrl(DEMO_VIDEO_URL) ?? DEMO_VIDEO_URL;



const SKIP = STR.session.skip;
const NEXT = STR.session.next;
const SOLVED = STR.session.solvedText;
const REVEAL = STR.taskActions.reveal;

const EXIT = STR.review.exit;
const FIRST_POSITION = 'Ферзевый мат';
const SECOND_POSITION = 'Первый ход';


async function startSession(
  positionIds: string[] = [DEMO_POSITION_IDS[0] as string, DEMO_POSITION_IDS[1] as string],
) {
  const session = createSession(PERSONAS.lite.userId, 'REVIEW', positionIds);
  server.use(http.post('/api/v1/review/start', () => HttpResponse.json(session)));

  const user = userEvent.setup();
  await renderApp(ROUTES.review);
  await user.click(await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }));
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: new RegExp(STR.review.startReview) })).toBeNull(),
  );
  return user;
}


function captureAttempts(): { current: SessionAttempt[] } {
  const captured = { current: [] as SessionAttempt[] };
  server.use(
    http.post('/api/v1/attempts', async ({ request }) => {
      const body = (await request.json()) as SessionAttempt;
      captured.current.push(body);
      submitReviewAttempt(PERSONAS.lite.userId, body);
      return HttpResponse.json(recordPlanAttempt(PERSONAS.lite.userId, body));
    }),
  );
  return captured;
}


function captureCompletion(): { current: SessionAttempt[] } {
  const captured = { current: [] as SessionAttempt[] };
  server.use(
    http.post('/api/v1/sessions/:sessionId/complete', async ({ request, params }) => {
      const body = (await request.json()) as { attempts?: SessionAttempt[] };
      captured.current = body.attempts ?? [];
      return HttpResponse.json(completeSession(String(params.sessionId), captured.current));
    }),
  );
  return captured;
}


async function solveMate() {
  await screen.findByText(FIRST_POSITION);
  await playMoveAndWait('f7', 'g7');
  await screen.findByText(SOLVED);
}


async function solveFirstMove(user: ReturnType<typeof userEvent.setup>) {
  await screen.findByText(SECOND_POSITION);
  await playMoveAndWait('e2', 'e4');
  await screen.findByText(SOLVED);
  await user.click(screen.getByRole('button', { name: NEXT }));
}


async function closeByReveal(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: REVEAL }));
  await user.click(await screen.findByRole('button', { name: NEXT }));
}

describe('Сессия: решение позиций', () => {
  it('сессия без очереди не открывает плеер: говорим, что повторять нечего', async () => {
    
    const session = { ...createSession(PERSONAS.lite.userId, 'REVIEW', []), positionIds: null };
    server.use(http.post('/api/v1/review/start', () => HttpResponse.json(session)));

    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await user.click(
      await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }),
    );

    
    expect(await screen.findByText(STR.review.empty)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: new RegExp(STR.review.startReview) })).toBeNull();
    expect(screen.queryByText(STR.session.startError)).toBeNull();
  });

  it('заголовок страницы стоит в столбце метаинформации рядом с доской, а не над ней', async () => {
    
    await startSession();
    await screen.findByText(FIRST_POSITION);

    
    
    const meta = document.querySelector<HTMLElement>('[data-play-meta]');
    expect(meta).not.toBeNull();
    expect(meta).toContainElement(
      screen.getByRole('heading', { name: STR.review.title, level: 1 }),
    );
  });

  it('верный ход решает позицию, но «Дальше» жмёт человек', async () => {
    
    const user = await startSession();

    
    await solveMate();

    
    expect(screen.getByText(SOLVED)).toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.queryByText(SECOND_POSITION)).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: NEXT }));

    
    expect(await screen.findByText(SECOND_POSITION)).toBeInTheDocument();
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
    
    
    
    await expectNoMoveList();
  });

  it('решённая задача не показывает «Пропущено»: вердикт стоит сверху и закрывает фазу', async () => {
    
    await startSession();

    
    await expectNoMoveList();

    
    await solveMate();

    
    const verdict = await screen.findByText(STR.session.solvedText);
    expect(screen.queryByText(STR.session.skippedText)).not.toBeInTheDocument();
    
    
    
    expect(verdict.closest('[data-play-meta]')).not.toBeNull();
    expect(verdict.closest('[data-play-panel]')).toBeNull();
    const board = document.querySelector('[data-play-board]');
    expect(verdict.compareDocumentPosition(board!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    
    
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();
  });

  it('перемотка показывает пройденное, хода не принимает, «в конец» возвращает к решению', async () => {
    
    await startSession();
    await solveMate();
    expect(hasPiece('g7')).toBe(true);

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));
    await waitFor(() => expect(hasPiece('f7')).toBe(true));

    
    expect(hasPiece('g7')).toBe(false);
    expect(screen.getByText(STR.session.historyViewing)).toBeInTheDocument();

    
    await clickSquare('f7');
    await clickSquare('g7');
    await waitFor(() => expect(hasPiece('g7')).toBe(false));

    
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toEnd }));

    
    await waitFor(() => expect(hasPiece('g7')).toBe(true));
    expect(screen.queryByText(STR.session.historyViewing)).not.toBeInTheDocument();
    expect(screen.getByText(SOLVED)).toBeInTheDocument();
  });

  it('подсказывает, чей ход, и убирает подсказку, когда позиция закрыта', async () => {
    
    await startSession();
    await screen.findByText(FIRST_POSITION);

    
    
    
    
    const hint = screen.getByText(STR.board.turnWhite);
    const layout = hint.closest('[data-play-layout]');
    expect(layout).not.toBeNull();
    expect(layout).toContainElement(document.querySelector<HTMLElement>('[data-square="e4"]'));
    await expectNoMoveList();
    expect(layout).toContainElement(screen.getByRole('button', { name: STR.gameHistory.toEnd }));

    
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(SOLVED);

    
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
  });

  it('ходить можно любой своей фигурой: неверный ход играется и откатывается', async () => {
    
    await startSession();
    await screen.findByText(FIRST_POSITION);

    
    clickSquare('g6');
    clickSquare('h6');

    
    const wrong = await screen.findByText(STR.session.wrongText);
    
    
    expect(wrong.closest('[data-play-meta]')).not.toBeNull();
    await waitFor(() => {
      expect(hasPiece('h6')).toBe(true);
      expect(hasPiece('g6')).toBe(false);
    });

    
    await waitFor(() => {
      expect(hasPiece('g6')).toBe(true);
      expect(hasPiece('h6')).toBe(false);
    });
    await expectNoMoveList();
  });

  it('первая подсказка помечает результат позиции решённым с помощью', async () => {
    
    const attempts = captureAttempts();
    const user = await startSession();

    
    await screen.findByText(FIRST_POSITION);
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));
    await playMoveAndWait('f7', 'g7');
    await screen.findByText(SOLVED);

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: DEMO_POSITION_IDS[0],
      result: 'SOLVED_WITH_HELP',
      hintPieceUsed: true,
      hintMoveUsed: false,
      attemptCount: 1,
      hadError: false,
    });
  });

  it('пропуска в пересмотре нет: задачу закрывает решение или показ решения', async () => {
    
    const user = await startSession();
    await screen.findByText(FIRST_POSITION);

    
    expect(screen.queryByRole('button', { name: SKIP })).not.toBeInTheDocument();

    
    await closeByReveal(user);
    expect(screen.queryByRole('button', { name: SKIP })).not.toBeInTheDocument();

    
    expect(await screen.findByText(SECOND_POSITION)).toBeInTheDocument();
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
  });

  it('последняя позиция завершает сессию: попытки уходят поштучно, итоги сходятся', async () => {
    
    const attempts = captureAttempts();
    const completion = captureCompletion();
    const user = await startSession();

    
    await solveMate();
    await user.click(screen.getByRole('button', { name: NEXT }));
    await solveFirstMove(user);

    
    expect(await screen.findByText(STR.review.summaryTitle)).toBeInTheDocument();
    const block = (label: string) => {
      const element = screen.getByText(label).closest('div');
      if (!element) throw new Error(`Блок итога «${label}» не найден`);
      return within(element);
    };
    expect(block(STR.session.summarySolved).getByText('2')).toBeInTheDocument();
    expect(block(STR.session.summaryUnresolved).getByText('0')).toBeInTheDocument();
    expect(block(STR.session.summaryPositions).getByText('2')).toBeInTheDocument();

    
    await waitFor(() => expect(attempts.current).toHaveLength(2));
    expect(attempts.current.map((attempt) => attempt.positionId)).toEqual([
      DEMO_POSITION_IDS[0],
      DEMO_POSITION_IDS[1],
    ]);
    expect(attempts.current.map((attempt) => attempt.result)).toEqual(['SOLVED', 'SOLVED']);
    expect(attempts.current[0]).toMatchObject({
      hadError: false,
      hintPieceUsed: false,
      hintMoveUsed: false,
      wrongMoves: [],
      pathNodeIds: ['n0'],
    });
    
    
    
    expect(completion.current.map((attempt) => attempt.positionId)).toEqual([
      DEMO_POSITION_IDS[0],
      DEMO_POSITION_IDS[1],
    ]);
    expect(completion.current.map((attempt) => attempt.result)).toEqual(['SOLVED', 'SOLVED']);
  });

  it('сбой закрытия прогона: сказан словами, а «Повторить» закрывает его, не повторяя попытки', async () => {
    
    
    const attempts = captureAttempts();
    const completions: SessionAttempt[][] = [];
    let failing = true;
    server.use(
      http.post('/api/v1/sessions/:sessionId/complete', async ({ request, params }) => {
        const body = (await request.json()) as { attempts?: SessionAttempt[] };
        if (failing) {
          failing = false;
          return new HttpResponse(null, { status: 500 });
        }
        completions.push(body.attempts ?? []);
        return HttpResponse.json(completeSession(String(params.sessionId), body.attempts ?? []));
      }),
    );
    const user = await startSession();

    
    await solveMate();
    await user.click(screen.getByRole('button', { name: NEXT }));
    await solveFirstMove(user);

    
    
    
    expect(await screen.findByText(STR.review.finishError)).toBeInTheDocument();
    expect(screen.queryByText(STR.review.summaryTitle)).toBeNull();
    expect(attempts.current).toHaveLength(2);

    
    await user.click(screen.getByRole('button', { name: STR.common.retry }));

    
    expect(await screen.findByText(STR.review.summaryTitle)).toBeInTheDocument();
    expect(completions).toHaveLength(1);
    expect(completions[0]).toHaveLength(2);
    expect(attempts.current).toHaveLength(2);
  });

  it('подсвечивает клетки сделанного хода — откуда и куда', async () => {
    
    await startSession();
    await solveMate();

    
    
    
    
    expect(document.querySelector('[data-square="f7"] > div')?.getAttribute('style')).toContain(
      '--board-active-soft',
    );
    expect(document.querySelector('[data-square="g7"] > div')?.getAttribute('style')).toContain(
      '--board-verdict-good',
    );
  });

  it('выход из сессии: сразу к списку пересмотра и ноль запросов на сервер', async () => {
    
    const attempts = captureAttempts();
    const user = await startSession();
    await screen.findByText(FIRST_POSITION);

    
    await user.click(screen.getByRole('button', { name: EXIT }));

    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }),
    ).toBeInTheDocument();

    
    await waitFor(() => expect(screen.queryByText(FIRST_POSITION)).not.toBeInTheDocument());
    expect(attempts.current).toHaveLength(0);
  });

  it('«Показать решение»: линия видна, запись уходит провалом, доска закрыта', async () => {
    
    const attempts = captureAttempts();
    const user = await startSession();
    await screen.findByText(FIRST_POSITION);

    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));

    
    expect(await screen.findByText(STR.session.revealedText)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: STR.session.hintMoveShort }),
    ).not.toBeInTheDocument();

    
    clickSquare('f7');

    
    
    
    expect(screen.queryByText(SOLVED)).not.toBeInTheDocument();
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: DEMO_POSITION_IDS[0],
      result: 'FAILED',
    });

    
    await user.click(screen.getByRole('button', { name: NEXT }));

    
    expect(await screen.findByText(SECOND_POSITION)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });

  it('превращение пешки требует выбора фигуры и решается только после него', async () => {
    
    const attempts = captureAttempts();
    const user = await startSession([DEMO_POSITION_IDS[2] as string]);
    await screen.findByText('Превращение');

    
    clickSquare('g7');
    clickSquare('g8');

    
    const picker = await screen.findByRole('dialog', { name: STR.board.promotion });
    expect(attempts.current).toHaveLength(0);

    
    await user.click(within(picker).getByRole('button', { name: STR.board.promotionQueen }));

    
    
    expect(await screen.findByText(SOLVED)).toBeInTheDocument();
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: DEMO_POSITION_IDS[2],
      result: 'SOLVED',
      pathNodeIds: ['n0'],
    });

    
    await user.click(screen.getByRole('button', { name: NEXT }));
    expect(await screen.findByText(STR.review.summaryTitle)).toBeInTheDocument();
    expect(attempts.current).toHaveLength(1);
  });

  it('позиция не загрузилась — ошибка с «Повторить»', async () => {
    
    server.use(
      http.get('/api/v1/positions/:positionId', () =>
        HttpResponse.json({ detail: 'Internal' }, { status: 500 }),
      ),
    );

    
    await startSession();

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.session.loadError);
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
  });

  it('после решения видео стоит над ходами и играет на месте', async () => {
    
    const user = await startSession();

    
    await solveMate();

    
    
    const title = await screen.findByText(STR.video.titles.position);
    expect(videoSrcs()).toEqual([]);

    
    const list = document.querySelector('[data-move-list]');
    expect(list).not.toBeNull();
    expect(
      (title as HTMLElement).compareDocumentPosition(list as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).not.toBe(0);

    
    
    
    const layout = document.querySelector<HTMLElement>('[data-play-layout]');
    const columns = [...(layout?.classList ?? [])].find((name) =>
      name.startsWith('lg:grid-cols-['),
    );
    expect(columns).toContain('minmax(24rem,50%)');

    
    await user.click(screen.getByRole('button', { name: STR.video.watch }));

    
    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(videoSrcs()).toEqual([VIDEO_SRC]);
  });
});
