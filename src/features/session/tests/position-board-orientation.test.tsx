import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Position } from '@/api/session';
import { bootstrapAuth } from '@/features/auth/hooks/auth-store';
import { pgnFromSans } from '@/lib/pgn';
import { boardSettingsOf, setActiveMockUser } from '@/mocks/handlers/auth';
import { PERSONAS } from '@/test/personas';
import { STR } from '@/ui/strings';
import { PositionBoardBody } from '@/features/session/components/position-player';




const WHITE_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const BLACK_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';


function positionOf(fen: string, sideToMove: 'w' | 'b', san: string): Position {
  return {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-000000000001',
    pgn: pgnFromSans(fen, [san]),
    fen,
    sideToMove,
    topic: 'Ориентация',
    editorialRating: 1200,
    questionTitle: 'Ориентация доски',
    status: 'PUBLISHED',
  };
}


function topLeftSquare(): string {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? '';
}


function renderBoardOnly(position: Position): void {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <PositionBoardBody
        header={null}
        position={position}
        onAttempt={vi.fn()}
        allowEngine={false}
        
        exit={{ label: 'К списку', onExit: vi.fn() }}
      />
    </QueryClientProvider>,
  );
}


async function renderBoard(position: Position): Promise<void> {
  setActiveMockUser(PERSONAS.lite.userId);
  await bootstrapAuth();

  renderBoardOnly(position);
  
  await screen.findByRole('button', { name: STR.session.hintHighlight });
}

describe('Ориентация доски в решении', () => {
  it('ход чёрных — чёрные снизу', async () => {
    
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'));

    
    expect(topLeftSquare()).toBe('h1');
  });

  it('ход белых — белые снизу', async () => {
    
    await renderBoard(positionOf(WHITE_FEN, 'w', 'e4'));

    
    expect(topLeftSquare()).toBe('a8');
  });

  it('меню у доски переворачивает эту доску и профиль не трогает', async () => {
    
    const user = userEvent.setup();
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'));
    expect(topLeftSquare()).toBe('h1');
    const stored = boardSettingsOf(PERSONAS.lite.userId).flipBoard;

    
    await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    await user.click(await screen.findByRole('button', { name: STR.board.flip }));

    
    await waitFor(() => expect(topLeftSquare()).toBe('a8'));

    
    expect(boardSettingsOf(PERSONAS.lite.userId).flipBoard).toBe(stored);
  });

  it('кнопка переворота рядом с доской делает то же, что пункт меню', async () => {
    
    const user = userEvent.setup();
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'));
    expect(topLeftSquare()).toBe('h1');

    
    const flipButton = screen.getByRole('button', { name: STR.board.flipAction });
    expect(flipButton).toHaveAttribute('aria-pressed', 'false');
    await user.click(flipButton);

    
    await waitFor(() => expect(topLeftSquare()).toBe('a8'));
    expect(flipButton).toHaveAttribute('aria-pressed', 'true');

    
    await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    expect(await screen.findByRole('button', { name: STR.board.flip })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('переворот живёт только у этой доски: следующая открывается неперевёрнутой', async () => {
    
    const user = userEvent.setup();
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'));
    await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    await user.click(await screen.findByRole('button', { name: STR.board.flip }));
    await waitFor(() => expect(topLeftSquare()).toBe('a8'));

    
    cleanup();
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'));

    
    expect(topLeftSquare()).toBe('h1');
  });
});
