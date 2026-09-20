import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Position } from '@/api/session';
import { bootstrapAuth } from '@/features/auth/auth-store';
import { pgnFromSans } from '@/lib/pgn';
import { boardSettingsOf, setActiveMockUser, setBoardSettings } from '@/mocks/handlers/auth';
import { PERSONAS } from '@/test/personas';
import { STR } from '@/ui/strings';
import { PositionBoardBody } from './position-player';




const WHITE_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const BLACK_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';


function positionOf(fen: string, sideToMove: 'w' | 'b', san: string): Position {
  return {
    id: 'aaaaaaaa-bbbb-4ccc-8ddd-000000000001',
    pgn: pgnFromSans(fen, [san]),
    fen,
    sideToMove,
    category: 'TACTICS',
    topic: 'Ориентация',
    editorialRating: 1200,
    questionTitle: 'Ориентация доски',
    status: 'PUBLISHED',
  };
}


function topLeftSquare(): string {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? '';
}


async function renderBoard(position: Position, flipBoard = false): Promise<void> {
  setActiveMockUser(PERSONAS.lite.userId);
  if (flipBoard) {
    setBoardSettings(PERSONAS.lite.userId, {
      ...boardSettingsOf(PERSONAS.lite.userId),
      flipBoard: true,
    });
  }
  await bootstrapAuth();

  renderBoardOnly(position);
  
  await screen.findByRole('button', { name: STR.session.hintPiece });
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
      />
    </QueryClientProvider>,
  );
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

  it('настройка «Перевёрнутая» переворачивает доску относительно стороны задачи', async () => {
    
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'), true);

    
    expect(topLeftSquare()).toBe('a8');
  });

  it('меню у доски переворачивает доску и сохраняет настройку в профиле', async () => {
    
    const user = userEvent.setup();
    await renderBoard(positionOf(BLACK_FEN, 'b', 'e5'));
    expect(topLeftSquare()).toBe('h1');

    
    await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    await user.click(await screen.findByRole('button', { name: STR.board.flip }));

    
    await waitFor(() => expect(topLeftSquare()).toBe('a8'));
    
    await waitFor(() => expect(boardSettingsOf(PERSONAS.lite.userId).flipBoard).toBe(true));
  });

  it('без профиля пункт меню выключен и объясняет почему', async () => {
    
    const user = userEvent.setup();
    renderBoardOnly(positionOf(BLACK_FEN, 'b', 'e5'));
    await screen.findByRole('button', { name: STR.session.hintPiece });

    
    await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
    const item = screen.getByRole('button', { name: STR.board.flip });

    
    expect(item).toBeDisabled();
    expect(screen.getByText(STR.board.settingsGuest)).toBeInTheDocument();

    
    await user.click(item);
    expect(topLeftSquare()).toBe('h1');
  });
});
