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


describe('Каркас доски: возврат с доски', () => {
  it('виден на любой ширине: меню на поверхности с доской нет', () => {
    
    render(
      withProviders(
        <BoardLayout
          turn={null}
          back={<a href="/">{STR.common.backHome}</a>}
          board={<div data-testid="board" />}
          panel={<p>{STR.session.hintHighlight}</p>}
        />,
      ),
    );

    
    const back = document.querySelector('[data-play-back]');
    expect(back).not.toBeNull();
    expect(back?.className).not.toContain('max-lg:hidden');

    
    expect(screen.getByRole('link', { name: STR.common.backHome })).toHaveAttribute('href', '/');
  });

  it('без возврата каркас полосу не рисует', () => {
    
    render(
      withProviders(<BoardLayout turn={null} board={<div data-testid="board" />} panel={<p />} />),
    );

    
    expect(document.querySelector('[data-play-back]')).toBeNull();
  });
});
