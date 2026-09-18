import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { MoveRecord } from '@/features/session/position-solver';
import { STR } from '@/ui/strings';
import { MoveHistoryPanel } from './move-history-panel';


describe('MoveHistoryPanel', () => {
  it('без ходов объясняет, с чего начать', () => {
    render(<MoveHistoryPanel moves={[]} />);

    expect(screen.getByText(STR.session.historyEmpty)).toBeInTheDocument();
  });

  it('складывает ходы в пары и подсвечивает последний', () => {
    const moves: MoveRecord[] = [
      { san: 'Nxf7', color: 'w' },
      { san: 'Kxf7', color: 'b' },
      { san: 'Qh5', color: 'w' },
    ];
    render(<MoveHistoryPanel moves={moves} />);

    
    expect(screen.getByText('1.')).toBeInTheDocument();
    expect(screen.getByText('2.')).toBeInTheDocument();
    expect(screen.getByText('Nxf7')).toBeInTheDocument();
    expect(screen.getByText('Kxf7')).toBeInTheDocument();

    
    expect(screen.getByText('Qh5')).toHaveClass('bg-accent-soft');
    expect(screen.getByText('Kxf7')).not.toHaveClass('bg-accent-soft');
  });

  it('длинная линия прокручивается, а не растягивает панель', () => {
    const moves: MoveRecord[] = Array.from({ length: 40 }, (_, i) => ({
      san: `M${i + 1}`,
      color: i % 2 === 0 ? 'w' : 'b',
    }));
    render(<MoveHistoryPanel moves={moves} />);

    const list = screen.getByText('M1').closest('ol');
    expect(list).not.toBeNull();
    expect(list).toHaveClass('max-h-[18rem]');
    expect(list).toHaveClass('overflow-y-auto');
  });
});
