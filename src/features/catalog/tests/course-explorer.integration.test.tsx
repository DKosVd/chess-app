import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { courseExplorerHref } from '@/features/catalog/constants';
import { ROUTES } from '@/routes';
import { clickSquare, hasPiece } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';



const COURSE_ID = '11111111-1111-4111-8111-111111111111';


function bookRow(san: string): HTMLElement {
  return screen.getByRole('button', { name: new RegExp(`^${san}`) });
}

describe('Вариации курса: книга и доска', () => {
  it('страница курса ведёт сюда ссылкой в правой колонке', async () => {
    
    const user = userEvent.setup();
    await renderApp(ROUTES.course.replace(':id', COURSE_ID));
    await user.click(await screen.findByRole('link', { name: STR.catalog.explorer.openLink }));

    
    expect(window.location.pathname).toBe(courseExplorerHref(COURSE_ID));
    expect(await screen.findByText(STR.catalog.explorer.title)).toBeInTheDocument();
    expect(document.querySelector('[data-play-board]')).not.toBeNull();
    expect(await screen.findByRole('button', { name: /^e4/ })).toBeInTheDocument();
  });

  it('книга показывает ходы линий курса из стартовой позиции', async () => {
    
    await renderApp(courseExplorerHref(COURSE_ID));

    
    const row = await screen.findByRole('button', { name: /^e4/ });
    expect(row).toHaveTextContent('2 линии');
    expect(within(row).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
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

  it('вкладка «Ходы» показывает сыгранное и возвращает доску в начало', async () => {
    
    const user = userEvent.setup();
    await renderApp(courseExplorerHref(COURSE_ID));
    await user.click(await screen.findByRole('button', { name: /^e4/ }));
    await waitFor(() => expect(hasPiece('e4')).toBe(true));

    
    await user.click(screen.getByRole('tab', { name: STR.catalog.explorer.tabs.moves }));

    
    expect(screen.getByText(/1\. e4/)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.catalog.explorer.reset }));

    
    await waitFor(() => expect(hasPiece('e2')).toBe(true));
    expect(hasPiece('e4')).toBe(false);
  });
});
