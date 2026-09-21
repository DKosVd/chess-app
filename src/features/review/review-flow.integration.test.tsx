import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { drillKindHref } from '@/features/drills/constants';
import { reviewPositionHref } from '@/features/review/constants';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function listRows(): HTMLElement[] {
  return screen.getAllByRole('link', { name: STR.review.openTask });
}


function rowOf(element: HTMLElement): HTMLElement {
  const row = element.closest('li');
  if (!row) throw new Error('Строка списка не найдена');
  return row;
}

function clickSquare(square: string) {
  const element = document.querySelector(`[data-square="${square}"]`);
  if (!element) throw new Error(`Клетка ${square} не найдена на доске`);
  fireEvent.click(element);
}


function solveFirstPosition() {
  clickSquare('f7');
  clickSquare('g7');
}

describe('Ревью: очередь повторений', () => {
  it('показывает превью позиции и бейдж готовности в строке', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.LEARNING }));

    
    let row: HTMLElement | undefined;
    await waitFor(() => {
      const rows = listRows();
      expect(rows).toHaveLength(1);
      row = rowOf(rows[0]);
    });
    expect(within(row as HTMLElement).getByText(STR.review.badge.WAITING)).toBeInTheDocument();
    expect(within(row as HTMLElement).getByRole('img')).toHaveAccessibleName(
      new RegExp(STR.review.boardPreview),
    );
  });

  it('сокращает список по фильтру очереди и SRS', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await screen.findAllByRole('link', { name: STR.review.openTask });

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.WITH_HELP }));
    await waitFor(() => expect(listRows()).toHaveLength(1));

    
    await user.click(screen.getByRole('button', { name: STR.review.filters.MASTERED }));
    await waitFor(() => expect(listRows()).toHaveLength(2));
  });

  it('снимает позицию с избранного и убирает её из фильтра «Избранное»', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await user.click(await screen.findByRole('button', { name: STR.review.filters.FAVORITES }));
    let waitingRow: HTMLElement | undefined;
    await waitFor(() => {
      const rows = listRows();
      expect(rows).toHaveLength(2);
      
      waitingRow = rows
        .map(rowOf)
        .find((row) => within(row).queryByText(STR.review.badge.WAITING) !== null);
      expect(waitingRow).toBeDefined();
    });

    
    await user.click(
      within(waitingRow as HTMLElement).getByRole('button', { name: STR.review.favouriteOn }),
    );

    
    await waitFor(() => expect(listRows()).toHaveLength(1));

    
    await user.click(screen.getAllByRole('button', { name: STR.review.favouriteOn })[0]);

    
    expect(await screen.findByText(STR.review.empty)).toBeInTheDocument();
  });

  it('в общем логе ведёт drill-строку в дриллы, а не в позицию', async () => {
    
    await renderApp(ROUTES.review);

    
    const drillRows = await screen.findAllByRole('link', { name: STR.review.openDrill });

    
    expect(drillRows[0]).toHaveAttribute('href', drillKindHref('INTUITION'));
    const row = rowOf(drillRows[0]);
    expect(within(row).getByText(STR.drills.kinds.INTUITION)).toBeInTheDocument();
    expect(within(row).getByText(STR.review.badge.NONE)).toBeInTheDocument();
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
    solveFirstPosition();
    expect(await screen.findByText(STR.session.solvedText)).toBeInTheDocument();
    
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: STR.review.done }));

    
    expect(await screen.findByText(STR.review.attemptSent)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.review.toList }));
    await user.click(await screen.findByRole('button', { name: STR.taskActions.exitLeave }));
    await user.click(await screen.findByRole('button', { name: STR.review.filters.DUE }));

    
    await waitFor(() => expect(listRows()).toHaveLength(1));
  });

  it('запускает пересмотр созревших позиций и открывает плеер', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(
      await screen.findByRole('button', { name: new RegExp(STR.review.startReview) }),
    );

    
    expect(await screen.findByRole('button', { name: STR.session.hintMove })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: STR.review.openTask })).not.toBeInTheDocument();
  });
});

describe('Ревью: доступ', () => {
  it('показывает замок на тарифе FREE', async () => {
    
    await renderApp(ROUTES.review, { as: 'free' });

    
    expect(await screen.findByText(STR.access.lockTitle)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });
});
