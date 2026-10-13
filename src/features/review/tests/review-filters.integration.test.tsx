import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { supportsReviewKind } from '@/api/review';
import { ROUTES } from '@/routes';
import { reviewJournalCards, reviewTaskCards } from '@/test/review';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';



const chip = (filter: keyof typeof STR.review.filters) =>
  screen.getByRole('button', { name: STR.review.filters[filter] });

describe('Ревью: вид записи в журнале', () => {
  it('выбор вида показывается только там, где его принимает сервер', () => {
    
    expect(supportsReviewKind('ALL')).toBe(true);
    expect(supportsReviewKind('READY')).toBe(false);
    expect(supportsReviewKind('FAVORITES')).toBe(false);
  });

  it('в журнале есть выбор вида, в очереди — нет', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await screen.findByRole('button', { name: STR.review.filters.ALL });

    
    const select = screen.getByRole('combobox', { name: STR.review.kindLabel });
    expect(select).toHaveValue('');

    
    await user.click(chip('READY'));

    
    await waitFor(() => expect(screen.queryByRole('combobox')).not.toBeInTheDocument());
  });

  it('вид записи сужает журнал: выбранный вид оставляет только свои строки', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await waitFor(() => expect(reviewJournalCards().length).toBeGreaterThan(1));
    const allRows = reviewJournalCards().length;

    
    await user.selectOptions(
      screen.getByRole('combobox', { name: STR.review.kindLabel }),
      STR.review.kinds.QUIET,
    );

    
    await waitFor(() => expect(reviewJournalCards()).toHaveLength(1));
    expect(reviewJournalCards().length).toBeLessThan(allRows);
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
    await waitFor(() => expect(reviewTaskCards().length).toBeGreaterThan(0));
    const dailyRows = reviewJournalCards().length;

    
    await user.selectOptions(select, '');

    
    await waitFor(() => expect(reviewJournalCards().length).toBeGreaterThan(dailyRows));
  });
});

describe('Ревью: фильтры списка', () => {
  it('«К повторению» показывает только созревшие позиции', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.READY }));

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(2));
    for (const row of reviewTaskCards()) {
      expect(row.closest('li')).toHaveTextContent(STR.review.badge.READY);
    }
  });

  it('«Избранное» берёт отмеченные позиции из любого источника', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.FAVORITES }));

    
    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(2));
    const text = reviewTaskCards()
      .map((row) => row.closest('li')?.textContent ?? '')
      .join(' ');
    expect(text).toContain(STR.review.badge.SCHEDULED);
    expect(text).toContain(STR.review.badge.MASTERED);
  });

  it('журнал шире очереди: в нём есть строки вне плана повторения', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await waitFor(() => expect(reviewJournalCards().length).toBeGreaterThan(1));
    const allRows = reviewJournalCards().length;

    
    await user.click(chip('READY'));

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(2));
    expect(reviewJournalCards().length).toBeLessThan(allRows);
  });
});
