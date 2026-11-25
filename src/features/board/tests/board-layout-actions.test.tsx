import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { BoardLayout } from '@/features/board/components/board-layout';
import { STR } from '@/ui/strings';


const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

function withProviders(ui: ReactNode) {
  return <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>;
}


function renderLayout({ listView = false }: { listView?: boolean } = {}) {
  return render(
    withProviders(
      <BoardLayout
        turn={null}
        listView={listView}
        board={<div data-testid="board" />}
        panel={
          <>
            <p data-testid="panel-first">{STR.session.hintHighlight}</p>
            <p data-testid="panel-last">{STR.session.skippedText}</p>
          </>
        }
      />,
    ),
  );
}

describe('Каркас доски: ряд действий — низ правой колонки', () => {
  it('ряд стоит после всего содержимого панели, а не в её начале', () => {
    
    renderLayout();

    
    const panel = document.querySelector('[data-play-panel]');
    expect(panel).not.toBeNull();
    const row = document.querySelector('[data-board-actions]');
    expect(row).not.toBeNull();
    expect(panel?.lastElementChild).toBe(row);

    
    
    const last = screen.getByTestId('panel-last');
    expect(row?.previousElementSibling).toBe(last);
  });

  it('ряд стоит один раз: панель ходов второго не добавляет', () => {
    
    renderLayout();

    
    expect(document.querySelectorAll('[data-board-actions]')).toHaveLength(1);
  });

  it('вид доски — последняя кнопка ряда действий', () => {
    
    renderLayout();

    
    
    const row = document.querySelector('[data-board-actions]');
    expect(row?.lastElementChild).toHaveAttribute('aria-label', STR.board.appearance);
  });

  it('кнопка вида списка есть только там, где список печатается', () => {
    
    const withoutList = renderLayout();
    expect(
      screen.queryByRole('button', { name: STR.gameHistory.viewLabel }),
    ).not.toBeInTheDocument();
    withoutList.unmount();

    
    renderLayout({ listView: true });

    
    expect(screen.getByRole('button', { name: STR.gameHistory.viewLabel })).toBeInTheDocument();
  });

  it('полоса возврата видна на телефоне: меню на этой поверхности нет', () => {
    
    render(
      withProviders(
        <BoardLayout
          turn={null}
          board={<div data-testid="board" />}
          panel={<div />}
          back={<button type="button">{STR.session.next}</button>}
        />,
      ),
    );

    
    
    
    
    expect(document.querySelector('[data-play-back]')).not.toHaveClass('max-lg:hidden');
    expect(screen.getByRole('button', { name: STR.session.next })).toBeInTheDocument();
  });
});
