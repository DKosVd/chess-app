import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { fenHref } from '@/features/analysis/constants';
import { orientationForSide, turnOf } from '@/features/board/utils/chess-utils';
import { reviewPositionHref } from '@/features/review/constants';
import { DEMO_POSITIONS, DEMO_POSITION_COMMENT, DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { ROUTES } from '@/routes';
import { nestedCards } from '@/test/nested-cards';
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


function fenOfPosition(id: string): string {
  const position = DEMO_POSITIONS.find((item) => item.id === id);
  if (!position) throw new Error(`В сидах нет позиции ${id}`);
  return position.fen;
}

describe('Ревью: очередь повторений', () => {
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

  it('в общем логе drill-строка ведёт в разбор по своему FEN, а не в позицию', async () => {
    
    await renderApp(ROUTES.review);

    
    const drillRows = await screen.findAllByRole('link', {
      name: new RegExp(STR.review.openAnalysis),
    });

    
    
    expect(drillRows[0]).toHaveAttribute('href', expect.stringContaining('/analysis?fen='));
    const row = reviewRowOf(drillRows[0]);
    expect(within(row).getByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();
    
    
    expect(within(row).queryByText(STR.review.badge.NONE)).toBeNull();
    expect(
      within(row).queryByRole('button', { name: STR.review.favouriteOff }),
    ).not.toBeInTheDocument();
  });
});

describe('Ревью: задача пересмотра', () => {
  it('решает позицию, отправляет итог и обновляет очередь', async () => {
    
    const user = userEvent.setup();
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));

    
    await screen.findByRole('button', { name: STR.session.hintMove });
    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();
    
    expect(screen.getAllByRole('button', { name: STR.review.toList })).toHaveLength(1);
    
    expect(screen.queryByRole('button', { name: STR.session.skip })).not.toBeInTheDocument();
    
    expect(screen.queryByText(STR.video.titles.position)).not.toBeInTheDocument();
    solveFirstPosition();
    expect(await screen.findByText(STR.session.solvedText)).toBeInTheDocument();
    
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
    
    expect(screen.getByText(STR.video.titles.position)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: STR.review.done }));

    
    expect(await screen.findByText(STR.review.attemptSent)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.review.toList }));
    await user.click(await screen.findByRole('button', { name: STR.review.filters.READY }));

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(1));
  });

  it('после решения показывает материал PGN: комментарий в списке ходов и разметку на доске', async () => {
    
    await renderApp(reviewPositionHref('aaaaaaaa-bbbb-4ccc-8ddd-111111111111'));

    
    await screen.findByRole('button', { name: STR.session.hintMove });
    expect(screen.queryByText(DEMO_POSITION_COMMENT)).not.toBeInTheDocument();
    expect(document.querySelector('svg path[stroke]')).toBeNull();

    
    
    expect(document.querySelector('[data-play-panel] [data-move-list]')).not.toBeNull();

    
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

    
    expect(await screen.findByRole('button', { name: STR.session.hintMove })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: STR.review.openTask })).not.toBeInTheDocument();
    
    expect(screen.queryByRole('button', { name: STR.session.skip })).not.toBeInTheDocument();
    
    await user.click(screen.getByRole('button', { name: STR.taskActions.reveal }));
    expect(screen.queryByRole('button', { name: STR.session.skip })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: STR.session.next }));
    expect(await screen.findByRole('button', { name: STR.session.hintMove })).toBeInTheDocument();
  });
});

describe('Ревью: итоги пересмотра', () => {
  it('в каждой строке итога есть путь в разбор по FEN позиции', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await user.click(
      await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }),
    );
    await screen.findByRole('button', { name: STR.session.hintMove });

    
    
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
