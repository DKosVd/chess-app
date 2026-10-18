import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { courseExplorerHref } from '@/features/catalog/constants';
import { ROUTES } from '@/routes';
import { clickSquare, hasPiece } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { STR } from '@/ui/strings';



const COURSE_ID = '11111111-1111-4111-8111-111111111111';

const PREMIUM_COURSE_ID = '44444444-4444-4444-8444-444444444444';


function bookRow(san: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${san}`) });
}

describe('Вариации курса: книга и доска', () => {
  it('страница курса ведёт сюда ссылкой в правой колонке', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.course.replace(':id', COURSE_ID));
    await user.click(await screen.findByRole('link', { name: STR.catalog.explorer.openLink }));

    
    expect(window.location.pathname).toBe(courseExplorerHref(COURSE_ID));
    
    
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Тактика: вилки и связки' }),
    ).toBeInTheDocument();
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(await screen.findByRole('button', { name: /^e4/ })).toBeInTheDocument();
  });

  it('книга показывает ходы линий курса из стартовой позиции', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));

    
    const row = await screen.findByRole('button', { name: /^e4/ });
    expect(row).toHaveTextContent('2 линии');
    expect(within(row).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    
    expect(screen.queryByRole('tablist')).toBeNull();
  });

  it('книжка в ряду действий доски показывает и прячет панель книги', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await screen.findByRole('button', { name: /^e4/ });

    
    const toggle = screen.getByRole('button', { name: STR.catalog.explorer.bookToggle });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('[data-board-actions]')).toContainElement(toggle);

    
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: /^e4/ })).toBeNull();

    
    await user.click(toggle);
    expect(await screen.findByRole('button', { name: /^e4/ })).toBeInTheDocument();
  });

  it('наведение на ход показывает стрелку, а уход её убирает', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    const row = await screen.findByRole('button', { name: /^e4/ });
    expect(document.querySelector('[data-arrow]')).toBeNull();

    
    await user.hover(row);

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull();
    expect(hasPiece('e2')).toBe(true);

    
    await user.unhover(row);

    
    expect(document.querySelector('[data-arrow]')).toBeNull();
  });

  it('сыгранный ход возвращается кнопкой «В начало»', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await user.click(await screen.findByRole('button', { name: /^e4/ }));
    await waitFor(() => expect(hasPiece('e4')).toBe(true));

    
    await user.click(screen.getByRole('button', { name: STR.catalog.explorer.reset }));

    
    
    await waitFor(() => expect(hasPiece('e2')).toBe(true));
    expect(hasPiece('e4')).toBe(false);
    expect(screen.queryByRole('button', { name: STR.catalog.explorer.reset })).toBeNull();
  });

  it('ход из книги играется на доске, и книга пересчитывается', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await screen.findByRole('button', { name: /^e4/ });

    
    await user.click(bookRow('e4'));

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(hasPiece('e2')).toBe(false);
    expect(await screen.findByRole('button', { name: /^e5/ })).toBeInTheDocument();
  });

  it('позиция, которую курс не играет, честно пуста', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));
    await screen.findByRole('button', { name: /^e4/ });

    
    clickSquare('d2');
    clickSquare('d4');

    
    await waitFor(() => expect(hasPiece('d4')).toBe(true));
    expect(await screen.findByText(STR.catalog.explorer.bookEmpty)).toBeInTheDocument();
  });
});

describe('Вариации курса: доступ и адрес', () => {
  it('курса нет — говорим это словами, а не «проверь связь»', async () => {
    
    const requests = watchRequests(['/catalog/courses/']);

    
    await renderApp(courseExplorerHref('9f0d3b6e-0000-4000-8000-000000000000'));

    
    expect(
      await screen.findByRole('heading', { name: STR.course.notFoundTitle }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    
    expect(screen.getAllByRole('link', { name: STR.catalog.backToCatalog }).length).toBeGreaterThan(
      0,
    );
    
    expect(requests.seen.some((path) => path.endsWith('/explorer'))).toBe(false);
    requests.stop();
  });

  it('премиум-курс на FREE — плашка и ни одного запроса книги', async () => {
    
    const requests = watchRequests([`/catalog/courses/${PREMIUM_COURSE_ID}`]);

    
    await renderApp(courseExplorerHref(PREMIUM_COURSE_ID), { as: 'free' });

    
    expect(
      await screen.findByRole('heading', { name: STR.course.premiumGateTitle }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.course.premiumGateCta })).toBeInTheDocument();
    
    expect(requests.seen.some((path) => path.includes('/explorer'))).toBe(false);
    requests.stop();
  });
});
