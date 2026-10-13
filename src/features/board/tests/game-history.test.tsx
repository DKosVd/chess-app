import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { GameHistoryNav } from '@/features/board/components/game-history';



describe('Перемотка по истории ходов', () => {
  it('кнопки крупные: 44px по каждой стороне, без сжатия в узкой панели', () => {
    render(<GameHistoryNav canPrev canNext onStart={vi.fn()} onPrev={vi.fn()} />);

    const button = screen.getByRole('button', { name: STR.gameHistory.toStart });
    expect(button).toHaveClass('h-11');
    expect(button).toHaveClass('w-11');
    expect(button).toHaveClass('shrink-0');
  });

  it('начало и шаг назад недоступны на первом ходу, вперёд и в конец — в конце', () => {
    const { rerender } = render(
      <GameHistoryNav canPrev={false} canNext onStart={vi.fn()} onEnd={vi.fn()} />,
    );

    expect(screen.getByRole('button', { name: STR.gameHistory.toStart })).toBeDisabled();
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeEnabled();

    rerender(<GameHistoryNav canPrev canNext={false} onStart={vi.fn()} onEnd={vi.fn()} />);

    expect(screen.getByRole('button', { name: STR.gameHistory.toStart })).toBeEnabled();
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeDisabled();
  });

  it('кнопок нет там, где шага нет: ряд собирается по обработчикам режима', () => {
    render(<GameHistoryNav canPrev canNext onStart={vi.fn()} onPrev={vi.fn()} />);

    expect(screen.getByRole('button', { name: STR.gameHistory.toStart })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: STR.gameHistory.nextMove }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameHistory.toEnd })).not.toBeInTheDocument();
  });

  it('зовёт свои обработчики', () => {
    const nav = {
      canPrev: true,
      canNext: true,
      onStart: vi.fn(),
      onPrev: vi.fn(),
      onNext: vi.fn(),
      onEnd: vi.fn(),
    };
    render(<GameHistoryNav {...nav} />);

    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.nextMove }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toEnd }));

    expect(nav.onStart).toHaveBeenCalledOnce();
    expect(nav.onPrev).toHaveBeenCalledOnce();
    expect(nav.onNext).toHaveBeenCalledOnce();
    expect(nav.onEnd).toHaveBeenCalledOnce();
  });

  it('кнопки вариантов появляются только с обработчиком и блокируются без соседей', () => {
    const { rerender } = render(<GameHistoryNav canPrev canNext />);
    expect(
      screen.queryByRole('button', { name: STR.gameHistory.variationNext }),
    ).not.toBeInTheDocument();

    const onVariation = vi.fn();
    rerender(<GameHistoryNav canPrev canNext canVariation onVariation={onVariation} />);
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.variationNext }));

    expect(onVariation).toHaveBeenCalledWith(1);

    rerender(<GameHistoryNav canPrev canNext canVariation={false} onVariation={onVariation} />);
    expect(screen.getByRole('button', { name: STR.gameHistory.variationPrev })).toBeDisabled();
  });

  it('счётчик полуходов показывается только когда он задан', () => {
    const { rerender } = render(<GameHistoryNav canPrev canNext onStart={vi.fn()} />);
    expect(screen.queryByText('7')).not.toBeInTheDocument();

    rerender(<GameHistoryNav canPrev canNext onStart={vi.fn()} ply={7} />);
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('шесть кнопок и счётчик укладываются в панель переносом, а не сжатием', () => {
    render(
      <GameHistoryNav
        canPrev
        canNext
        canVariation
        onStart={vi.fn()}
        onPrev={vi.fn()}
        onNext={vi.fn()}
        onEnd={vi.fn()}
        onVariation={vi.fn()}
        ply={12}
      />,
    );

    const row = screen.getByRole('button', { name: STR.gameHistory.toStart }).parentElement;
    expect(row).toHaveClass('flex-wrap');
    expect(screen.getByText('12')).toBeInTheDocument();
  });
});
