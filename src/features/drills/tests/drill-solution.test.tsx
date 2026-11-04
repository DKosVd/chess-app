import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DrillItem } from '@/api/drills';
import { DrillSolution } from '@/features/drills/components/drill-solution';
import { STR } from '@/ui/strings';


const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const ITEM: DrillItem = {
  id: 'intuition-table',
  kind: 'INTUITION',
  rating: 1500,
  fen: FEN,
  colorToMove: 'w',
  topMove: { san: 'e4', uci: 'e2e4', evaluation: 0 },
};

describe('Разбор «Интуиции»: таблица только из движка', () => {
  it('не добавляет эталон карточки в список лучших ходов', () => {
    
    render(
      <DrillSolution
        item={ITEM}
        answer={{ correct: true, playedUci: 'e2e4' }}
        candidates={[
          { san: 'd4', uci: 'd2d4', evaluation: 20 },
          { san: 'Nf3', uci: 'g1f3', evaluation: 25 },
        ]}
      />,
    );

    
    const table = screen.getByRole('table');
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent('d4');
    expect(rows[2]).toHaveTextContent('Nf3');
  });

  it('разбор не требует `topMove`: без эталона таблица движка всё равно видна', () => {
    
    render(
      <DrillSolution
        item={{ ...ITEM, topMove: null }}
        answer={{ correct: true, playedUci: 'e2e4' }}
        candidates={[{ san: 'd4', uci: 'd2d4', evaluation: 20 }]}
      />,
    );

    
    expect(screen.getByText(new RegExp(STR.drills.solutionYourMove))).toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});
