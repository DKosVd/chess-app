import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { BoardLookMenu } from '@/features/board/components/board-look-menu';
import { STR } from '@/ui/strings';


const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

describe('Вид доски из ряда действий', () => {
  it('значок открывает пресеты доски и наборы фигур', async () => {
    
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={queryClient}>
        <BoardLookMenu />
      </QueryClientProvider>,
    );

    
    await user.click(screen.getByRole('button', { name: STR.board.appearance }));

    
    expect(await screen.findByText(STR.settings.themeTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.settings.pieceSetTitle)).toBeInTheDocument();
    expect(screen.getByText(STR.settings.presets.brown)).toBeInTheDocument();
    expect(screen.getByText(STR.settings.pieceSets.default)).toBeInTheDocument();
    expect(screen.getByText(STR.settings.pieceSets.sketch)).toBeInTheDocument();
  });
});
