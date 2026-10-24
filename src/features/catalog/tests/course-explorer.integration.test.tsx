import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { courseExplorerHref } from '@/features/catalog/constants';
import { ROUTES } from '@/routes';
import { clickSquare, hasPiece } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';



const COURSE_ID = '11111111-1111-4111-8111-111111111111';

const PREMIUM_COURSE_ID = '44444444-4444-4444-8444-444444444444';


function bookList(): HTMLElement {
  return screen.getByRole('list', { name: STR.catalog.explorer.bookTitle });
}


function bookRow(san: string): HTMLElement {
  return within(bookList()).getByRole('button', { name: new RegExp(`^${san}`) });
}


async function findBookRow(san: string): Promise<HTMLElement> {
  const list = await screen.findByRole('list', { name: STR.catalog.explorer.bookTitle });
  return within(list).findByRole('button', { name: new RegExp(`^${san}`) });
}


function queryBookRow(san: string): HTMLElement | null {
  return within(bookList()).queryByRole('button', { name: new RegExp(`^${san}`) });
}

describe('Вариации курса: книга и доска', () => {
  it('страница курса ведёт сюда ссылкой в правой колонке', async () => {
    
    
    const user = userEvent.setup();
    await renderApp(ROUTES.course.replace(':id', COURSE_ID));
    const links = await screen.findAllByRole('link', { name: STR.catalog.explorer.openLink });
    await user.click(links[0]);

    
    expect(window.location.pathname).toBe(courseExplorerHref(COURSE_ID));
    
    
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Тактика: вилки и связки' }),
    ).toBeInTheDocument();
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(await findBookRow('e4')).toBeInTheDocument();
  });

  it('доска открывается белыми снизу и не переворачивается за ходом книги', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));
    await findBookRow('e4');

    
    
    
    const squares = Array.from(document.querySelectorAll('[data-square]')).map((square) =>
      square.getAttribute('data-square'),
    );
    expect(squares[0]).toBe('a8');
    expect(squares.at(-1)).toBe('h1');
  });

  it('книга — таблица «ход · линии · игры» из стартовой позиции', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));

    
    const row = await findBookRow('e4');
    expect(row).toHaveTextContent('e4');
    expect(row).toHaveTextContent('2');
    expect(row).toHaveTextContent('100%');
    expect(screen.getByText(STR.catalog.explorer.bookColumns.move)).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.explorer.bookColumns.lines)).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.explorer.bookColumns.games)).toBeInTheDocument();
    
    expect(within(row).queryByRole('progressbar')).toBeNull();
    
    expect(screen.queryByRole('tablist')).toBeNull();
  });

  it('книга живёт внизу панели ходов и без подписи «Книга курса»', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));
    const book = await findBookRow('e4');

    
    const panel = document.querySelector('[data-move-list]');
    expect(panel).toContainElement(book);
    
    expect(screen.queryByRole('heading', { name: STR.catalog.explorer.bookTitle })).toBeNull();
    
    expect(bookList()).toHaveClass('divide-y');
  });

  it('пока книга грузится — шапка таблицы на месте, сверху подложка с лоадером', async () => {
    
    server.use(
      http.get('/api/v1/catalog/courses/:id/explorer', async () => {
        await delay(200);
        return HttpResponse.json({ moves: [], lineCount: 0 });
      }),
    );

    
    await renderApp(courseExplorerHref(COURSE_ID));

    
    expect(await screen.findByText(STR.catalog.explorer.bookColumns.move)).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.explorer.bookColumns.lines)).toBeInTheDocument();
    expect(screen.getByText(STR.catalog.explorer.bookColumns.games)).toBeInTheDocument();
    
    await waitFor(() => {
      const overlay = document.querySelector('[data-move-list] [aria-busy="true"]');
      expect(overlay).not.toBeNull();
      expect(overlay?.querySelector('svg')).not.toBeNull();
      expect(overlay).toHaveTextContent(STR.catalog.explorer.bookLoading);
    });
    
    expect(screen.queryByText(STR.catalog.explorer.bookLoading, { selector: 'p' })).toBeNull();
  });

  it('движок стоит шапкой карточки ходов и считает показанную позицию', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));
    await findBookRow('e4');

    
    const toggle = screen.getByRole('switch', { name: STR.analysisEngine.title });
    expect(document.querySelector('[data-move-list]')).toContainElement(toggle);
  });

  it('книжка в ряду действий доски показывает и прячет панель книги', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await findBookRow('e4');

    
    const toggle = screen.getByRole('button', { name: STR.catalog.explorer.bookToggle });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('[data-board-actions]')).toContainElement(toggle);

    
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('list', { name: STR.catalog.explorer.bookTitle })).toBeNull();

    
    await user.click(toggle);
    expect(await findBookRow('e4')).toBeInTheDocument();
  });

  it('наведение на ход показывает стрелку, а уход её убирает', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    const row = await findBookRow('e4');
    expect(document.querySelector('[data-arrow]')).toBeNull();

    
    await user.hover(row);

    
    expect(document.querySelector('[data-arrow="e2-e4"]')).not.toBeNull();
    expect(hasPiece('e2')).toBe(true);

    
    await user.unhover(row);

    
    expect(document.querySelector('[data-arrow]')).toBeNull();
  });

  it('сыгранное хранится в панели ходов, и перемотка возвращает позицию', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await user.click(await findBookRow('e4'));
    await waitFor(() => expect(hasPiece('e4')).toBe(true));

    
    const list = screen.getByRole('list', { name: STR.catalog.explorer.movesLabel });
    expect(within(list).getByRole('button', { name: 'e4' })).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));

    
    await waitFor(() => expect(hasPiece('e2')).toBe(true));
    expect(hasPiece('e4')).toBe(false);
    expect(await screen.findByText(STR.catalog.explorer.viewingHint)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.toEnd }));
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(screen.queryByText(STR.catalog.explorer.viewingHint)).toBeNull();
  });

  it('отмотал назад — книга снова про ту позицию', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await user.click(await findBookRow('e4'));
    expect(await findBookRow('e5')).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));

    
    await waitFor(() => expect(hasPiece('e2')).toBe(true));
    expect(await findBookRow('e4')).toBeInTheDocument();
    expect(queryBookRow('e5')).toBeNull();
  });

  it('ход из книги на просмотре начинает новую линию, а не продолжает старую', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await user.click(await findBookRow('e4'));
    await findBookRow('e5');
    await user.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));
    await waitFor(() => expect(hasPiece('e2')).toBe(true));

    
    await user.click(await findBookRow('e4'));

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    const list = screen.getByRole('list', { name: STR.catalog.explorer.movesLabel });
    expect(within(list).getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText(STR.catalog.explorer.viewingHint)).toBeNull();
  });

  it('ход с доски на просмотре тоже начинает новую линию', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await user.click(await findBookRow('e4'));
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    await user.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
    await waitFor(() => expect(hasPiece('e2')).toBe(true));

    
    clickSquare('d2');
    clickSquare('d4');

    
    await waitFor(() => expect(hasPiece('d4')).toBe(true));
    expect(hasPiece('d2')).toBe(false);
    expect(hasPiece('e4')).toBe(false);
    expect(screen.queryByText(STR.catalog.explorer.viewingHint)).toBeNull();
    const list = screen.getByRole('list', { name: STR.catalog.explorer.movesLabel });
    expect(within(list).getAllByRole('button')).toHaveLength(1);
    expect(within(list).getByRole('button', { name: 'd4' })).toBeInTheDocument();
  });

  it('ход из книги играется на доске, и книга пересчитывается', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await findBookRow('e4');

    
    await user.click(bookRow('e4'));

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(hasPiece('e2')).toBe(false);
    expect(await findBookRow('e5')).toBeInTheDocument();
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
