import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import {
  historyLimitOf,
  HISTORY_LIMIT_FREE,
  HISTORY_LIMIT_PAID,
  reviewAnalysisHref,
} from '@/features/game-review/constants';
import { saveAnalysisGame } from '@/mocks/state/analysis-games';
import { ROUTES } from '@/routes';
import { PERSONAS } from '@/test/personas';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';



const PGN = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 *';


function seedAnalysis(userId: string, analysis = 'Анализ партии: тест') {
  return saveAnalysisGame(userId, { pgn: PGN, analysis }, HISTORY_LIMIT_PAID);
}

describe('Оценка игры: список разборов', () => {
  it('без разборов говорит об этом и ведёт оценивать партию', async () => {
    
    await renderApp(ROUTES.gameReview);

    
    
    
    expect(await screen.findByText(STR.gameReview.historyEmptyTitle)).toBeInTheDocument();
    const start = screen.getAllByRole('link', { name: STR.gameReview.historyStart });
    expect(start).toHaveLength(1);
    expect(start[0]).toHaveAttribute('href', reviewAnalysisHref());
  });

  it('строка истории ведёт в свой разбор по id, свежие сверху', async () => {
    
    const first = seedAnalysis(PERSONAS.lite.userId, 'Первый разбор');
    const second = seedAnalysis(PERSONAS.lite.userId, 'Второй разбор');

    
    await renderApp(ROUTES.gameReview);
    const rows = await screen.findAllByRole('link', {
      name: new RegExp(STR.gameReview.historyOpen),
    });

    
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute('href', reviewAnalysisHref({ id: second.id }));
    expect(rows[1]).toHaveAttribute('href', reviewAnalysisHref({ id: first.id }));

    
    
    const list = rows[0].closest('ul');
    expect(list?.parentElement?.className ?? '').not.toContain('bg-surface');
  });

  it('под списком назван предел истории тира', async () => {
    
    seedAnalysis(PERSONAS.free.userId);

    
    await renderApp(ROUTES.gameReview, { as: 'free' });

    
    expect(
      await screen.findByText(new RegExp(`Храним последние ${HISTORY_LIMIT_FREE}`)),
    ).toBeInTheDocument();
  });

  it('сломанный запрос истории — честная ошибка с повтором, а не «пусто»', async () => {
    
    server.use(
      http.get('/api/v1/analysis/games', () =>
        HttpResponse.json({ detail: 'boom' }, { status: 500 }),
      ),
    );

    
    await renderApp(ROUTES.gameReview);

    
    expect(await screen.findByText(STR.gameReview.historyFailed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.common.retry })).toBeInTheDocument();
    expect(screen.queryByText(STR.gameReview.historyEmptyTitle)).toBeNull();
  });

  it('главное действие в шапке ведёт в новый разбор', async () => {
    
    await renderApp(ROUTES.gameReview);
    const header = await screen.findByRole('heading', {
      level: 1,
      name: STR.gameReview.historyTitle,
    });

    
    const actions = within(header.closest('header') as HTMLElement);
    expect(actions.getByRole('link', { name: STR.gameReview.historyStart })).toHaveAttribute(
      'href',
      reviewAnalysisHref(),
    );
  });
});

describe('Предел истории по тиру', () => {
  it('FREE — десять разборов, платный — сто', () => {
    
    expect(historyLimitOf({ isFree: true } as Parameters<typeof historyLimitOf>[0])).toBe(
      HISTORY_LIMIT_FREE,
    );
    expect(historyLimitOf({ isFree: false } as Parameters<typeof historyLimitOf>[0])).toBe(
      HISTORY_LIMIT_PAID,
    );
  });
});
