import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { TurnHint, TurnHintStrip } from '@/features/board/components/turn-hint';


function withProviders(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

describe('TurnHint', () => {
  it('при ходе белых пишет «Ход белых»', () => {
    render(<TurnHintStrip turn="w" piece={<svg />} />);

    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnBlack)).not.toBeInTheDocument();
  });

  it('при ходе чёрных пишет «Ход чёрных»', () => {
    render(<TurnHintStrip turn="b" piece={<svg />} />);

    expect(screen.getByText(STR.board.turnBlack)).toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
  });

  it('фигура стоит в полосе и скрыта от скринридера', () => {
    
    const { container } = render(<TurnHintStrip turn="w" piece={<svg data-testid="king" />} />);

    
    const figure = container.querySelector('[aria-hidden="true"]');
    expect(figure).not.toBeNull();
    expect(figure?.querySelector('svg')).not.toBeNull();
    expect(figure).toHaveClass('size-9');
  });

  it('король берётся из набора доски: без своего набора — библиотечный', () => {
    
    withProviders(<TurnHint turn="w" />);

    
    expect(document.querySelector('[aria-hidden="true"]')?.querySelector('svg')).not.toBeNull();
  });
});
