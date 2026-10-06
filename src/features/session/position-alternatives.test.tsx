import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Position } from '@/api/session';
import { clickSquare, hasPiece } from '@/test/board';
import { STR } from '@/ui/strings';
import { PositionBoardBody } from './position-player';



const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const PGN = `[SetUp "1"]\n[FEN "${FEN}"]\n\n1. e4 (1. d4 {ферзевая структура} d5) 1... e5 2. Nf3 *`;

const POSITION: Position = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-000000000002',
  pgn: PGN,
  fen: FEN,
  sideToMove: 'w',
  topic: 'Альтернативы',
  editorialRating: 1200,
  questionTitle: 'Найди основную линию',
  status: 'PUBLISHED',
};

afterEach(cleanup);


function renderBoard(): void {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <PositionBoardBody
        header={null}
        position={POSITION}
        onAttempt={vi.fn()}
        allowEngine={false}
        
        warnAlternatives
        exit={{ label: 'К списку', onExit: vi.fn() }}
      />
    </QueryClientProvider>,
  );
}

describe('Задачи дня: альтернатива на доске', () => {
  it('ход в альтернативу объявлен оранжевым, а не ошибкой', async () => {
    
    renderBoard();

    
    clickSquare('d2');
    clickSquare('d4');

    
    expect(await screen.findByText(STR.session.alternativeText)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.wrongText)).not.toBeInTheDocument();

    
    await waitFor(() => expect(hasPiece('d4')).toBe(true));

    
    
    await waitFor(() => expect(hasPiece('d4')).toBe(false), { timeout: 3000 });
    expect(screen.queryByText(STR.session.alternativeText)).not.toBeInTheDocument();
  });

  it('ветка PGN видна в панели ходов под сыгранным ходом — ходами и текстом', async () => {
    
    renderBoard();

    
    clickSquare('e2');
    clickSquare('e4');

    
    
    expect(await screen.findByText('d4')).toBeInTheDocument();
    expect(await screen.findByText('ферзевая структура')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'd4' })).not.toBeInTheDocument();
  });

  it('основная линия по-прежнему принимается как ход решения', async () => {
    
    renderBoard();

    
    clickSquare('e2');
    clickSquare('e4');

    
    await waitFor(() => expect(hasPiece('e4')).toBe(true));
    expect(screen.queryByText(STR.session.alternativeText)).not.toBeInTheDocument();
  });
});
