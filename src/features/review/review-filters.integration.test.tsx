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

describe('Ревью: новые очереди', () => {
  it('«Пора играть» показывает только позиции с наступившим сроком', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.PLAY_NOW }));

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(2));
    for (const row of reviewTaskCards()) {
      expect(row.closest('li')).toHaveTextContent(STR.review.badge.DUE_PLAY_NOW);
    }
  });

  it('«С ошибками» оставляет записи, где ошибка была', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);

    
    await user.click(await screen.findByRole('button', { name: STR.review.filters.ERRORS }));

    
    await waitFor(() => expect(reviewTaskCards()).toHaveLength(1));
  });

  it('«История» ведёт тот же журнал, что «Всё»', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await waitFor(() => expect(reviewJournalCards().length).toBeGreaterThan(1));
    const allRows = reviewJournalCards().length;

    
    await user.click(chip('HISTORY'));

    
    await waitFor(() => expect(reviewJournalCards()).toHaveLength(allRows));
    expect(screen.getByRole('combobox', { name: STR.review.kindLabel })).toBeInTheDocument();
  });
});
