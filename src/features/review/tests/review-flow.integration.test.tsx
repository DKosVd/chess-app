import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { SessionAttempt } from '@/api/session';
import { fenHref } from '@/features/analysis/constants';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { reviewPositionHref, reviewSessionOf } from '@/features/review/constants';
import { DEMO_POSITIONS, DEMO_POSITION_COMMENT, DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { recordPlanAttempt } from '@/mocks/state/plan';
import { listReviews, reviewCounts, submitReviewAttempt } from '@/mocks/state/review';
import { completeSession } from '@/mocks/state/sessions';
import { ROUTES } from '@/routes';
import { nestedCards } from '@/test/nested-cards';
import { PERSONAS } from '@/test/personas';
import { reviewRowOf, reviewTaskCards } from '@/test/review';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { watchRequests } from '@/test/requests';
import { STR } from '@/ui/strings';



function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}


function solveFirstPosition() {
  clickSquare('f7');
  clickSquare('g7');
}


function solveAlternative() {
  clickSquare('f7');
  clickSquare('f8');
}


function captureAttempt(failFirst = false): { current: SessionAttempt[] } {
  const captured = { current: [] as SessionAttempt[] };
  let failing = failFirst;
  server.use(
    http.post('/api/v1/attempts', async ({ request }) => {
      if (failing) {
        failing = false;
        return new HttpResponse(null, { status: 500 });
      }
      const body = (await request.json()) as SessionAttempt;
      captured.current.push(body);
      submitReviewAttempt(PERSONAS.lite.userId, body);
      return HttpResponse.json(recordPlanAttempt(PERSONAS.lite.userId, body));
    }),
  );
  return captured;
}


function fenOfPosition(id: string): string {
  const position = DEMO_POSITIONS.find((item) => item.id === id);
  if (!position) throw new Error(`В сидах нет позиции ${id}`);
  return position.fen;
}

describe('Ревью: очередь повторений', () => {
  it('кнопка пересмотра стоит своим рядом — над табами, а не в шапке', async () => {
    
    await renderApp(ROUTES.review);
    const start = await screen.findByRole('button', {
      name: new RegExp(STR.review.startReview),
    });

    
    
    
    await waitFor(() => expect(document.querySelector('[data-review-grid]')).not.toBeNull());
    const filters = document.querySelector('[data-review-filters]') as HTMLElement;
    const grid = document.querySelector('[data-review-grid]') as HTMLElement;
    expect(start.compareDocumentPosition(filters) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    expect(start.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
  });

  it('поднимает доступное к решению: строка «Играть сейчас» — первой', async () => {
    
    
    const journal = [...listReviews(PERSONAS.lite.userId, 'ALL')].reverse();
    server.use(
      http.get('/api/v1/review', () =>
        HttpResponse.json({
          items: journal,
          page: 1,
          pageSize: 20,
          total: journal.length,
          ...reviewCounts(PERSONAS.lite.userId),
        }),
      ),
    );

    
    await renderApp(ROUTES.review);

    
    
    const cards = await screen.findAllByRole('link', { name: new RegExp(STR.review.openTask) });
    expect(within(reviewRowOf(cards[0])).getByText(STR.review.badge.READY)).toBeInTheDocument();
  });

  it('показывает карточку позиции: превью, бейдж и статус', async () => {
    
    await renderApp(ROUTES.review);

    
    
    let card: HTMLElement | undefined;
    await waitFor(() => {
      const cards = reviewTaskCards().filter((row) =>
        row.textContent?.includes(STR.review.badge.SCHEDULED),
      );
      expect(cards).toHaveLength(1);
      card = cards[0];
    });
    const scope = within(card as HTMLElement);
    expect(scope.getByText(STR.review.badge.SCHEDULED)).toBeInTheDocument();
    
    
    const preview = card!.querySelector('img');
    expect(preview).not.toBeNull();
    expect(preview).toHaveAttribute('alt', '');
    expect(preview!.getAttribute('width')).toBe(preview!.getAttribute('height'));
    expect(card).toHaveAccessibleName(new RegExp(`^${STR.review.openTask}: `));
  });

  it('переключение фильтров сужает список', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await screen.findAllByRole('link', { name: new RegExp(STR.review.openTask) });
    const allCards = reviewTaskCards().length;

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.READY }));
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(2));
    expect(reviewTaskCards().length).toBeLessThan(allCards);
  });

  it('снимает позицию с избранного и убирает её из фильтра «Избранное»', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await user.click(await screen.findByRole('button', { name: STR.review.filters.FAVORITES }));
    let waitingRow: HTMLElement | undefined;
    await waitFor(() => {
      const rows = reviewTaskCards();
      expect(rows).toHaveLength(2);
      
      waitingRow = rows
        .map(reviewRowOf)
        .find((row) => within(row).queryByText(STR.review.badge.SCHEDULED) !== null);
      expect(waitingRow).toBeDefined();
    });

    
    await user.click(
      within(waitingRow as HTMLElement).getByRole('button', { name: STR.review.favouriteOn }),
    );

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(1));

    
    await user.click(screen.getAllByRole('button', { name: STR.review.favouriteOn })[0]);

    
    expect(await screen.findByText(STR.review.emptyFiltered)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.review.resetFilter })).toBeInTheDocument();
    expect(screen.queryByText(STR.review.empty)).not.toBeInTheDocument();
  });

  it('в общем логе drill-строка ведёт в повтор своей карточки', async () => {
    
    await renderApp(ROUTES.review);

    
    const drillRows = await screen.findAllByRole('link', {
      name: new RegExp(STR.review.repeatDrill),
    });

    
    
    expect(drillRows[0]).toHaveAttribute('href', expect.stringContaining('/review/drill/'));
    const row = reviewRowOf(drillRows[0]);
    expect(within(row).getByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();
    
    
    expect(within(row).queryByText(STR.review.badge.NONE)).toBeNull();
    expect(
      within(row).queryByRole('button', { name: STR.review.favouriteOff }),
    ).not.toBeInTheDocument();
  });
});

describe('Ревью: задача пересмотра', () => {
  it('решает позицию, отправляет итог сразу и обновляет очередь', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));

    
    await screen.findByRole('button', { name: STR.session.hintHighlight });
    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();
    
    expect(screen.getAllByRole('button', { name: STR.review.toList })).toHaveLength(1);
    
    expect(screen.queryByRole('button', { name: STR.session.skip })).not.toBeInTheDocument();
    
    expect(screen.queryByText(STR.video.titles.position)).not.toBeInTheDocument();
    solveFirstPosition();
    expect(await screen.findByText(STR.session.solvedText)).toBeInTheDocument();
    
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
    
    expect(screen.getByText(STR.video.titles.position)).toBeInTheDocument();

    
    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
      result: 'SOLVED',
    });
    expect(screen.queryByText(STR.review.sending)).not.toBeInTheDocument();
    const next = await screen.findByRole('button', { name: STR.session.next });
    expect(next).toBeInTheDocument();
    
    
    
    expect(next).toHaveClass('h-control-sm');

    
    await user.click(screen.getByRole('button', { name: STR.session.next }));
    await user.click(await screen.findByRole('button', { name: STR.review.filters.READY }));

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(1));
    
    expect(attempts.current).toHaveLength(1);
  });

  it('разбор после решения — панелью ходов: переключатель движка, а не чекбокс у итога', async () => {
    
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));
    await screen.findByRole('button', { name: STR.session.hintHighlight });

    
    solveFirstPosition();
    await screen.findByText(STR.session.solvedText);

    
    
    
    expect(
      screen.queryByRole('checkbox', { name: STR.analysisEngine.title }),
    ).not.toBeInTheDocument();

    
    
    const engineToggle = screen.getByRole('switch', { name: STR.analysisEngine.title });
    const panel = document.querySelector('[data-play-panel]');
    const nav = screen.getByRole('button', { name: STR.gameHistory.toEnd });
    expect(panel).not.toBeNull();
    expect(panel?.contains(engineToggle)).toBe(true);
    expect(
      engineToggle.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('альтернативу не зачитывают: «неплохой ход, но есть лучше» и откат, как в задачах дня', async () => {
    
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));
    await screen.findByRole('button', { name: STR.session.hintHighlight });

    
    solveAlternative();

    
    
    
    expect(await screen.findByText(STR.session.alternativeText)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.solvedText)).not.toBeInTheDocument();

    
    
    const fenNow = () => document.querySelector('[data-board] p')?.textContent ?? '';
    await waitFor(() => expect(fenNow()).toContain('7k/5Q2/6K1'));
    await waitFor(
      () => expect(screen.queryByText(STR.session.alternativeText)).not.toBeInTheDocument(),
      { timeout: 3000 },
    );
    
    
    await waitFor(
      () => {
        solveFirstPosition();
        expect(screen.queryByText(STR.session.solvedText)).not.toBeNull();
      },
      { timeout: 4000 },
    );
  });

  it('задача из журнала зачитывается рамкой прогона: сессия REVIEW и complete с попыткой', async () => {
    
    const completions: SessionAttempt[][] = [];
    server.use(
      http.post('/api/v1/sessions/:sessionId/complete', async ({ request, params }) => {
        const body = (await request.json()) as { attempts?: SessionAttempt[] };
        completions.push(body.attempts ?? []);
        return HttpResponse.json(completeSession(String(params.sessionId), body.attempts ?? []));
      }),
    );
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));

    
    await screen.findByRole('button', { name: STR.session.hintHighlight });
    solveFirstPosition();
    await screen.findByText(STR.session.solvedText);

    
    
    
    
    await waitFor(() => expect(completions).toHaveLength(1));
    expect(completions[0]).toHaveLength(1);
    expect(completions[0][0]).toMatchObject({
      positionId: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
      result: 'SOLVED',
    });
  });

  it('позиция вне очереди — просмотр: решать нельзя, но есть путь в разбор', async () => {
    
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-444444444444'));

    
    expect(await screen.findByText(STR.review.notDueTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.review.notDueText)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.analysisBoard.openInAnalysis })).toHaveAttribute(
      'href',
      expect.stringContaining('/analysis?'),
    );

    
    expect(screen.queryByRole('button', { name: STR.session.hintHighlight })).toBeNull();
    expect(screen.queryByRole('button', { name: STR.session.next })).toBeNull();

    
    
    
    expect(document.querySelector('[data-move-list]')).toBeNull();
    expect(screen.queryByRole('button', { name: STR.gameHistory.nextMove })).toBeNull();
  });

  it('сбой отправки: попытка не теряется, «Дальше» до успеха нет', async () => {
    
    const attempts = captureAttempt(true);
    const user = userEvent.setup();
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));
    await screen.findByRole('button', { name: STR.session.hintHighlight });

    
    solveFirstPosition();

    
    expect(await screen.findByText(STR.review.attemptError)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.session.next })).not.toBeInTheDocument();
    expect(attempts.current).toEqual([]);

    
    await user.click(screen.getByRole('button', { name: STR.common.retry }));

    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(await screen.findByRole('button', { name: STR.session.next })).toBeInTheDocument();
  });

  it('вторая подсказка открывает решение и снимает зачёт', async () => {
    
    const attempts = captureAttempt();
    const user = userEvent.setup();
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));
    await screen.findByRole('button', { name: STR.session.hintHighlight });

    
    await user.click(screen.getByRole('button', { name: STR.session.hintHighlight }));

    
    expect(screen.queryByText(STR.session.hintsLimited)).not.toBeInTheDocument();
    
    
    expect(screen.getByRole('button', { name: STR.session.hintWords })).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.session.hintWords }));

    
    expect(await screen.findByText(STR.session.hintsLimited)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.revealedText)).not.toBeInTheDocument();
    
    
    
    await waitFor(() => expect(attempts.current).toHaveLength(1));
    expect(attempts.current[0]).toMatchObject({
      positionId: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
      result: 'FAILED',
      hintPieceUsed: true,
    });
  });

  it('после решения показывает материал PGN: комментарий в списке ходов и разметку на доске', async () => {
    
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));

    
    await screen.findByRole('button', { name: STR.session.hintHighlight });
    expect(screen.queryByText(DEMO_POSITION_COMMENT)).not.toBeInTheDocument();
    expect(document.querySelector('svg path[stroke]')).toBeNull();

    
    
    
    
    expect(document.querySelector('[data-play-panel] [data-move-list]')).toBeNull();
    expect(screen.getByRole('button', { name: STR.gameHistory.prevMove })).toBeInTheDocument();

    
    solveFirstPosition();
    await screen.findByText(STR.session.solvedText);

    
    const note = (await screen.findByText(DEMO_POSITION_COMMENT)).closest('[data-move-note]');
    if (!note) throw new Error('Заметка комментария не найдена в списке ходов');

    
    
    expect(document.querySelector('svg path[stroke]')).not.toBeNull();
    expect(
      document.querySelector('[data-square="g7"] div[style*="radial-gradient"]'),
    ).not.toBeNull();
  });

  it('позиция без партии доской не открывается: сказано словами, а не пустой доской', async () => {
    
    server.use(
      http.get('/api/v1/positions/:positionId', () => {
        const position = DEMO_POSITIONS[0];
        if (!position) throw new Error('В сидах нет позиции');
        return HttpResponse.json({ ...position, pgn: null });
      }),
    );
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));

    
    
    
    expect(await screen.findByText(STR.common.noSolution)).toBeInTheDocument();
    expect(document.querySelector('[data-board]')).toBeNull();
    expect(document.querySelector('[data-play-panel]')).toBeNull();
  });

  it('запускает пересмотр созревших позиций и открывает плеер', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(
      await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }),
    );

    
    
    
    await waitFor(() => expect(window.location.pathname).toBe(ROUTES.reviewProgress));
    expect(reviewSessionOf(window.location.search)).not.toBeNull();
    expect(
      await screen.findByRole('button', { name: STR.session.hintHighlight }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: STR.review.openTask })).not.toBeInTheDocument();
    
    expect(screen.queryByRole('button', { name: STR.session.skip })).not.toBeInTheDocument();
    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    expect(screen.queryByRole('button', { name: STR.session.skip })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: STR.session.next }));
    expect(
      await screen.findByRole('button', { name: STR.session.hintHighlight }),
    ).toBeInTheDocument();
  });

  it('прогона в адресе нет — называем причину и даём путь к списку', async () => {
    
    
    await renderApp(ROUTES.reviewProgress);

    
    
    expect(await screen.findByText(STR.review.progressMissing)).toBeInTheDocument();
    const back = screen.getByRole('link', { name: STR.review.toList });
    expect(back).toHaveAttribute('href', ROUTES.review);
  });
});

describe('Ревью: итоги пересмотра', () => {
  it('в каждой строке итога есть путь в разбор по FEN позиции', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await user.click(
      await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }),
    );
    await screen.findByRole('button', { name: STR.session.hintHighlight });

    
    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    await user.click(await screen.findByRole('button', { name: STR.session.next }));
    await user.click(await screen.findByRole('button', { name: STR.taskActions.reveal }));
    await user.click(await screen.findByRole('button', { name: STR.session.next }));
    expect(await screen.findByText(STR.review.summaryTitle)).toBeInTheDocument();

    
    
    let links: HTMLElement[] = [];
    await waitFor(() => {
      links = screen.getAllByRole('link', { name: STR.analysisBoard.openInAnalysis });
      expect(links).toHaveLength(2);
    });
    
    
    const analyzeHref = (fen: string) =>
      `${fenHref(fen)}&orientation=${orientationForSide(turnOf(fen), false)}`;
    expect(links[0]).toHaveAttribute('href', analyzeHref(fenOfPosition(DEMO_POSITION_IDS[0])));
    expect(links[1]).toHaveAttribute('href', analyzeHref(fenOfPosition(DEMO_POSITION_IDS[1])));

    
    
    expect(nestedCards()).toEqual([]);
  });
});

describe('Ревью: доступ', () => {
  it('на FREE раздела нет: плашка вместо очереди и ни одного запроса к ней', async () => {
    
    const requests = watchRequests(['/review']);

    
    await renderApp(ROUTES.review, { as: 'free' });

    
    expect(await screen.findByText(STR.access.paidAreaText)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
    
    expect(screen.queryByRole('button', { name: STR.review.filters.ALL })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: new RegExp(STR.review.startReview) }),
    ).not.toBeInTheDocument();

    
    
    expect(requests.seen).toEqual([]);
    requests.stop();
  });
});
