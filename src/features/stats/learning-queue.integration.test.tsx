import { screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import type { LearningQueueItem, ProgressSnapshot } from '@/api/progress';
import { DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';
import { QUEUE_PREVIEW } from './constants';




function progressWithQueue(queue: LearningQueueItem[]): ProgressSnapshot {
  const due = queue.filter((i) => i.reviewStatus === 'DUE');
  const learning = queue.filter((i) => i.reviewStatus === 'LEARNING');
  const play = (items: LearningQueueItem[]) => items.filter((i) => i.playNow).length;
  return {
    trainingDays30: 18,
    positions30: 34,
    streak: 3,
    trainingRating: 1500,
    ratedPositionsCount: 2,
    masteredCount: 12,
    dueReviewCount: play(due) + play(learning),
    duePlayNowCount: play(due),
    learningPlayNowCount: play(learning),
    dueCount: due.length,
    learningCount: learning.length,
    learningQueue: queue,
    history: [],
  };
}

function item(
  over: Partial<LearningQueueItem> & Pick<LearningQueueItem, 'positionId'>,
): LearningQueueItem {
  return {
    reviewStatus: 'DUE',
    playNow: false,
    nextReviewAt: null,
    failures: 0,
    independentSolves: 0,
    hintsUsed: 0,
    ...over,
  };
}


function queueRow(index: number): HTMLElement {
  const label = screen.getByText(`${STR.stats.queuePosition} ${index}`);
  const row = label.closest('li');
  if (!row) throw new Error('Строка очереди не найдена');
  return row;
}

describe('Статистика: очередь повторения', () => {
  it('показывает счётчики и первые строки — самые проблемные сверху', async () => {
    
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json(
          progressWithQueue([
            item({ positionId: DEMO_POSITION_IDS[0], playNow: true, failures: 1 }),
            item({
              positionId: DEMO_POSITION_IDS[1],
              playNow: true,
              reviewStatus: 'LEARNING',
              failures: 3,
              hintsUsed: 2,
            }),
            item({ positionId: DEMO_POSITION_IDS[2], nextReviewAt: '2026-09-20T10:00:00.000Z' }),
          ]),
        ),
      ),
    );

    
    await renderApp(ROUTES.stats, { as: 'lite' });

    
    await screen.findByText(`${STR.stats.queuePosition} 1`);
    expect(screen.getByText(STR.stats.queueTitle)).toBeInTheDocument();
    expect(queueRow(1)).toHaveTextContent('3');
    expect(queueRow(1)).toHaveTextContent(STR.review.badge.LEARNING_PLAY_NOW);

    
    expect(queueRow(1)).toHaveTextContent(STR.stats.queueErrors.few);
    expect(queueRow(3)).toHaveTextContent(STR.review.badge.WAITING);
    expect(queueRow(3)).toHaveTextContent(STR.review.waitingUntil);
    expect(screen.getByText(STR.stats.queuePlayNow)).toBeInTheDocument();
    expect(screen.getByText(STR.stats.queueWaiting)).toBeInTheDocument();
  });

  it('строка ведёт в разбор этой позиции', async () => {
    
    server.use(
      http.get('/api/v1/progress', () =>
        HttpResponse.json(
          progressWithQueue([item({ positionId: DEMO_POSITION_IDS[3], playNow: true })]),
        ),
      ),
    );

    
    await renderApp(ROUTES.stats, { as: 'lite' });
    const link = await screen.findByRole('link', { name: `${STR.stats.queuePosition} 1` });

    
    expect(link).toHaveAttribute(
      'href',
      ROUTES.reviewPosition.replace(':positionId', DEMO_POSITION_IDS[3]),
    );
  });

  it('длинную очередь режет до превью и говорит об этом', async () => {
    
    const many = Array.from({ length: QUEUE_PREVIEW + 3 }, (_, i) =>
      item({ positionId: DEMO_POSITION_IDS[i % DEMO_POSITION_IDS.length] + i, playNow: true }),
    );
    server.use(http.get('/api/v1/progress', () => HttpResponse.json(progressWithQueue(many))));

    
    await renderApp(ROUTES.stats, { as: 'lite' });
    await screen.findByText(`${STR.stats.queuePosition} 1`);

    
    expect(screen.getAllByText(STR.stats.queueOpen)).toHaveLength(QUEUE_PREVIEW);
    expect(screen.getByText(STR.stats.queueMore)).toBeInTheDocument();
  });

  it('пустая очередь — не ошибка, а честное «всё разобрано»', async () => {
    
    server.use(http.get('/api/v1/progress', () => HttpResponse.json(progressWithQueue([]))));

    
    await renderApp(ROUTES.stats, { as: 'lite' });

    
    expect(await screen.findByText(STR.stats.queueEmpty)).toBeInTheDocument();
    expect(screen.queryByText(STR.stats.errorLoad)).not.toBeInTheDocument();
  });
});
