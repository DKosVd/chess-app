import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { TurnHint } from '@/features/board/components/turn-hint';


describe('TurnHint', () => {
  it('при ходе белых пишет «Ход белых»', () => {
    render(<TurnHint turn="w" />);

    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnBlack)).not.toBeInTheDocument();
  });

  it('при ходе чёрных пишет «Ход чёрных»', () => {
    render(<TurnHint turn="b" />);

    expect(screen.getByText(STR.board.turnBlack)).toBeInTheDocument();
    expect(screen.queryByText(STR.board.turnWhite)).not.toBeInTheDocument();
  });

  it('точка цвета — декор: скрыта от скринридера', () => {
    const { container } = render(<TurnHint turn="w" />);

    const dot = container.querySelector('[aria-hidden="true"]');
    expect(dot).not.toBeNull();
    expect(dot).toHaveClass('bg-white');
  });
});
