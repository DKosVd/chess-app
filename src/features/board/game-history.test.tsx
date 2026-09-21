import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { GameHistory, GameHistoryNav, type GameStep } from './game-history';



const STEPS: GameStep[] = [
  { san: 'Nxf7', color: 'w' },
  { san: 'Kxf7', color: 'b' },
  { san: 'Qh5', color: 'w' },
];

describe('GameHistory', () => {
  it('без ходов объясняет, что листать нечего', () => {
    render(<GameHistory steps={[]} current={-1} />);

    expect(screen.getByText(STR.gameHistory.empty)).toBeInTheDocument();
  });

  it('складывает шаги в пары и подсвечивает показанный', () => {
    render(<GameHistory steps={STEPS} current={2} />);

    
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('Qh5')).toHaveClass('bg-accent-soft');
    expect(screen.getByText('Kxf7')).not.toHaveClass('bg-accent-soft');
  });

  it('свой текст пустой истории не подменяется общим', () => {
    render(<GameHistory steps={[]} current={-1} empty={STR.session.historyEmpty} />);

    expect(screen.getByText(STR.session.historyEmpty)).toBeInTheDocument();
    expect(screen.queryByText(STR.gameHistory.empty)).not.toBeInTheDocument();
  });

  it('длинная партия прокручивается, а не растягивает панель', () => {
    const steps: GameStep[] = Array.from({ length: 40 }, (_, i) => ({
      san: `M${i + 1}`,
      color: i % 2 === 0 ? ('w' as const) : ('b' as const),
    }));
    render(<GameHistory steps={steps} current={steps.length - 1} />);

    const list = screen.getByRole('list');
    expect(list).toHaveClass('overflow-y-auto');
    expect(list).toHaveClass('max-h-[18rem]');
  });

  it('клик по шагу отдаёт его индекс', () => {
    const onJump = vi.fn();
    render(<GameHistory steps={STEPS} current={-1} onJump={onJump} />);

    fireEvent.click(screen.getByText('Kxf7'));

    expect(onJump).toHaveBeenCalledWith(1);
  });

  it('шаг — цель на 24px (минимум WCAG 2.2), как в списке разбора', () => {
    render(<GameHistory steps={STEPS} current={-1} onJump={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Nxf7' })).toHaveClass('py-1');
  });

  it('без перехода по шагу ходы — не кнопки: нажимать нечего', () => {
    render(<GameHistory steps={STEPS} current={2} />);

    expect(screen.getByText('Nxf7')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nxf7' })).not.toBeInTheDocument();
  });

  it('нумерует строки от начала: линия с хода чёрных — «1. …ход» и «2. ход»', () => {
    
    render(
      <GameHistory
        steps={[
          { san: 'Kxf7', color: 'b' },
          { san: 'Nf3', color: 'w' },
          { san: 'Ke8', color: 'b' },
        ]}
        current={2}
      />,
    );

    const rows = screen.getAllByRole('listitem');
    expect(rows.map((row) => row.firstElementChild?.textContent)).toEqual(['1.', '2.']);
    expect(rows[0]).toHaveTextContent('Kxf7');
    expect(rows[1]).toHaveTextContent('Nf3');
  });

  it('без обработчиков перемотки панель остаётся списком без кнопок', () => {
    render(<GameHistory steps={STEPS} current={2} />);

    expect(
      screen.queryByRole('button', { name: STR.gameHistory.prevMove }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameHistory.toStart })).not.toBeInTheDocument();
  });

  it('с обработчиками показывает перемотку и зовёт их', () => {
    const nav = {
      canPrev: true,
      canNext: true,
      onStart: vi.fn(),
      onPrev: vi.fn(),
      onNext: vi.fn(),
      onEnd: vi.fn(),
    };
    render(<GameHistory steps={STEPS} current={1} {...nav} />);

    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.nextMove }));
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toEnd }));

    expect(nav.onStart).toHaveBeenCalledOnce();
    expect(nav.onPrev).toHaveBeenCalledOnce();
    expect(nav.onNext).toHaveBeenCalledOnce();
    expect(nav.onEnd).toHaveBeenCalledOnce();
  });
});

describe('GameHistoryNav', () => {
  it('кнопки перемотки крупные: 44px по каждой стороне', () => {
    render(<GameHistoryNav canPrev canNext onStart={vi.fn()} onPrev={vi.fn()} />);

    const button = screen.getByRole('button', { name: STR.gameHistory.toStart });
    expect(button).toHaveClass('h-11');
    expect(button).toHaveClass('w-11');
    
    expect(button).toHaveClass('shrink-0');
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
});
