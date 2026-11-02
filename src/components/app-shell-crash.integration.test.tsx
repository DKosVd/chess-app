import { screen, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';


vi.mock('@/features/session/components/position-player', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/session/components/position-player')>()),
  PositionBoardBody: () => {
    throw new Error('Страница сломалась');
  },
}));


const POSITION = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
  pgn: '[FEN "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1"]\n\n1. Qg7#',
  fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
  sideToMove: 'w',
  category: 'TACTICS',
  topic: 'Мат в 1',
  editorialRating: 1200,
  questionTitle: 'Ферзевый мат',
  status: 'PUBLISHED',
};

describe('Каркас: падение страницы', () => {
  afterEach(() => {
    server.resetHandlers();
  });

  it('оставляет меню на месте и показывает экран ошибки вместо страницы', async () => {
    
    server.use(http.get('/api/v1/positions/:positionId', () => HttpResponse.json(POSITION)));

    
    await renderApp(ROUTES.reviewPosition.replace(':positionId', POSITION.id), { as: 'lite' });

    
    expect(await screen.findByText(STR.errorBoundary.title)).toBeInTheDocument();

    
    
    
    expect(screen.getByRole('link', { name: new RegExp(STR.nav.home) })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: new RegExp(STR.nav.trainingRoom) }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('banner', { name: STR.shell.topBar })).getByRole('link', {
        name: STR.shell.profile,
      }),
    ).toBeInTheDocument();
  });
});
