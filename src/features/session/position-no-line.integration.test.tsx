import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';




const NO_LINE_POSITION = {
  id: 'aaaaaaaa-bbbb-4ccc-8ddd-111111111111',
  fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
  sideToMove: 'w',
  category: 'TACTICS',
  topic: 'Мат в 1',
  editorialRating: 1200,
  questionTitle: 'Ферзевый мат',
  status: 'PUBLISHED',
};

describe('Задача без линии решения', () => {
  afterEach(() => {
    server.resetHandlers();
  });

  it('показывает, что решать нечего, и не роняет страницу', async () => {
    
    server.use(
      http.get('/api/v1/positions/:positionId', () => HttpResponse.json(NO_LINE_POSITION)),
    );

    
    await renderApp(ROUTES.reviewPosition.replace(':positionId', NO_LINE_POSITION.id), {
      as: 'lite',
    });

    
    expect(await screen.findByText(STR.common.noSolution)).toBeInTheDocument();

    
    expect(screen.queryByText(STR.errorBoundary.title)).not.toBeInTheDocument();
    expect(screen.getByText(NO_LINE_POSITION.questionTitle)).toBeInTheDocument();
  });
});
