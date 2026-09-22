import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { supportsReviewKind } from '@/api/review';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function listCards(): HTMLElement[] {
  return screen.getAllByRole('link', { name: new RegExp(STR.review.openTask) });
}


function journalRows(): HTMLElement[] {
  return [
    ...screen.queryAllByRole('link', { name: new RegExp(STR.review.openTask) }),
    ...screen.queryAllByRole('link', { name: new RegExp(STR.review.openAnalysis) }),
  ];
}

const chip = (filter: keyof typeof STR.review.filters) =>
  screen.getByRole('button', { name: STR.review.filters[filter] });

describe('Ревью: вид записи в журнале', () => {
  it('выбор вида показывается только там, где его принимает сервер', () => {
    
    expect(supportsReviewKind('ALL')).toBe(true);
    expect(supportsReviewKind('HISTORY')).toBe(true);
    expect(supportsReviewKind('PLAY_NOW')).toBe(false);
    expect(supportsReviewKind('ERRORS')).toBe(false);
    expect(supportsReviewKind('MASTERED')).toBe(false);
  });

  it('в журнале есть выбор вида, в очереди — нет', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await screen.findByRole('button', { name: STR.review.filters.ALL });

    
    const select = screen.getByRole('combobox', { name: STR.review.kindLabel });
    expect(select).toHaveValue('');

    
    await user.click(chip('PLAY_NOW'));

    
    await waitFor(() => expect(screen.queryByRole('combobox')).not.toBeInTheDocument());
  });

  it('вид записи сужает журнал: выбранный вид оставляет только свои строки', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await waitFor(() => expect(journalRows().length).toBeGreaterThan(1));
    const allRows = journalRows().length;

    
    await user.selectOptions(
      screen.getByRole('combobox', { name: STR.review.kindLabel }),
      STR.review.kinds.QUIET,
    );

    
    await waitFor(() => expect(journalRows()).toHaveLength(1));
    expect(journalRows().length).toBeLessThan(allRows);
    expect(screen.getByRole('link', { name: new RegExp(STR.review.openAnalysis) })).toHaveAttribute(
      'href',
      expect.stringContaining('/analysis?fen='),
    );
  });

  it('фильтр журнала можно вернуть к «все виды»', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    const select = await screen.findByRole('combobox', { name: STR.review.kindLabel });
    await user.selectOptions(select, STR.review.kinds.DAILY);
    await waitFor(() => expect(listCards().length).toBeGreaterThan(0));
    const dailyRows = journalRows().length;

    
    await user.selectOptions(select, '');

    
    await waitFor(() => expect(journalRows().length).toBeGreaterThan(dailyRows));
  });
});

describe('Ревью: новые очереди', () => {
  it('«Пора играть» показывает только позиции с наступившим сроком', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.PLAY_NOW }));

    
    await waitFor(() => expect(listCards()).toHaveLength(2));
    for (const row of listCards()) {
      expect(row.closest('li')).toHaveTextContent(STR.review.badge.DUE_PLAY_NOW);
    }
  });

  it('«С ошибками» оставляет записи, где ошибка была', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.ERRORS }));

    
    await waitFor(() => expect(listCards()).toHaveLength(1));
  });

  it('«История» ведёт тот же журнал, что «Всё»', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await waitFor(() => expect(journalRows().length).toBeGreaterThan(1));
    const allRows = journalRows().length;

    
    await user.click(chip('HISTORY'));

    
    await waitFor(() => expect(journalRows()).toHaveLength(allRows));
    expect(screen.getByRole('combobox', { name: STR.review.kindLabel })).toBeInTheDocument();
  });
});
