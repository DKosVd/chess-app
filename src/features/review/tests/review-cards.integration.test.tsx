import { HttpResponse, delay, http } from 'msw';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { nestedCards } from '@/test/nested-cards';
import { reviewRowOf, reviewTaskCards } from '@/test/review';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';




function cardWithText(text: string): HTMLElement | null {
  const card = reviewTaskCards().find((link) => within(link).queryByText(text) !== null);
  return card ? reviewRowOf(card) : null;
}


async function waitForCards(): Promise<void> {
  await waitFor(() => expect(reviewTaskCards().length).toBeGreaterThan(0));
}

describe('Ревью: карточка позиции', () => {
  it('называет статус один раз: у освоенной позиции нет двух «Освоено»', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();

    
    const card = cardWithText(STR.review.badge.MASTERED);

    
    expect(card).not.toBeNull();
    expect(within(card!).getAllByText(STR.review.badge.MASTERED)).toHaveLength(1);
  });

  it('показывает рейтинг задачи: по нему позицию подбирали в тренировке', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();

    
    
    expect(
      screen.getAllByText(new RegExp(`${STR.review.ratingLabel}: \\d+`)).length,
    ).toBeGreaterThan(0);
  });

  it('показывает признаки истории: с ошибками и с подсказкой — у своих позиций', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();

    
    expect(cardWithText(STR.review.filters.ERRORS)).not.toBeNull();
    expect(cardWithText(STR.review.filters.WITH_HELP)).not.toBeNull();
    
    const clean =
      cardWithText(STR.review.badge.SCHEDULED) ?? cardWithText(STR.review.badge.MASTERED);
    expect(clean).not.toBeNull();
    expect(within(clean!).queryByText(STR.review.filters.ERRORS)).toBeNull();
    expect(within(clean!).queryByText(STR.review.filters.WITH_HELP)).toBeNull();
  });

  it('держит лицо карточки: превью есть у каждой строки и декоративно', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();

    
    
    for (const link of reviewTaskCards()) {
      const preview = link.querySelector('img');
      expect(preview).not.toBeNull();
      expect(preview).toHaveAttribute('alt', '');
    }
  });

  it('строка журнала выглядит как соседи: превью у неё тоже есть', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();

    
    const journalRows = [
      ...document.querySelectorAll('a[href^="/review/drill/"]'),
      ...document.querySelectorAll('a[href^="/analysis?"]'),
    ];

    
    
    
    expect(journalRows.length).toBeGreaterThan(0);
    for (const row of journalRows) {
      expect(row.querySelector('img')).not.toBeNull();
      expect(row.closest('li')?.className).not.toContain('col-span-full');
    }
  });

  it('держит избранное вне ссылки: кнопка внутри ссылки невалидна', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();

    
    const favourite = [
      ...screen.queryAllByRole('button', { name: STR.review.favouriteOff }),
      ...screen.queryAllByRole('button', { name: STR.review.favouriteOn }),
    ];

    
    expect(favourite.length).toBeGreaterThan(0);
    for (const button of favourite) expect(button.closest('a')).toBeNull();
  });

  it('не ставит карточку в карточку: панель списка — не карточка', async () => {
    
    await renderApp(ROUTES.review);
    await waitFor(() => expect(document.querySelector('[data-review-grid]')).not.toBeNull());

    
    
    expect(nestedCards()).toEqual([]);
  });

  it('объявляет четыре шага сетки: базовый и три брейкпоинта', async () => {
    
    await renderApp(ROUTES.review);
    await waitFor(() => expect(document.querySelector('[data-review-grid]')).not.toBeNull());

    
    const grid = document.querySelector('[data-review-grid]')!;
    const steps = grid.className.match(/(?:^|\s)(?:sm:|lg:|xl:)?grid-cols-\d+/g) ?? [];
    expect(steps).toHaveLength(4);
    expect(steps.some((step) => !step.includes(':'))).toBe(true);
  });

  it('держит липкую панель и сетку в одном контейнере без обрезки', async () => {
    
    await renderApp(ROUTES.review);
    await waitFor(() => expect(document.querySelector('[data-review-grid]')).not.toBeNull());

    
    
    
    const filters = document.querySelector<HTMLElement>('[data-review-filters]')!;
    const grid = document.querySelector<HTMLElement>('[data-review-grid]')!;
    const parent = filters.parentElement!;
    expect(parent).toContainElement(grid);
    expect(parent.className).not.toContain('overflow-hidden');
    expect(filters.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('об обновлении говорит лоадером поверх списка, а не подписью строкой', async () => {
    
    await renderApp(ROUTES.review);
    await waitForCards();
    const grid = document.querySelector('[data-review-grid]')!;
    
    
    expect(grid.className).not.toContain('opacity-');
    expect(grid).toHaveAttribute('aria-busy', 'false');

    
    server.use(
      http.get('/api/v1/review', async () => {
        await delay(200);
        return HttpResponse.json({ items: [], page: 1, pageSize: 20, total: 0 });
      }),
    );

    
    await userEvent.click(screen.getByRole('button', { name: STR.review.filters.READY }));

    
    
    
    
    const overlay = await waitFor(() =>
      within(document.querySelector('[data-review-grid]')!.parentElement!).getByRole('status'),
    );
    expect(overlay).toHaveTextContent(STR.review.updating);
    expect(document.querySelector('[data-review-grid]')).toHaveAttribute('aria-busy', 'true');
    expect(reviewTaskCards().length).toBeGreaterThan(0);
  });

  it('помечает выбранный фильтр нажатым', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.review);
    await waitForCards();

    
    const chip = screen.getByRole('button', { name: STR.review.filters.READY });
    await user.click(chip);

    
    await waitFor(() => expect(chip).toHaveAttribute('aria-pressed', 'true'));
    expect(screen.getByRole('button', { name: STR.review.filters.ALL })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});
