import { describe, expect, it } from 'vitest';
import {
  ANALYSIS_ID_PARAM,
  gameReviewHref,
  readAnalysisIdParam,
  reviewAnalysisHref,
} from '@/features/game-review/constants';
import { ROUTES } from '@/routes';



const PGN = '[Event "Тест"]\n\n1. e4 e5 *';

describe('Ссылки разбора партии', () => {
  it('голая ссылка ведёт на страницу разбора, а не в список', () => {
    expect(reviewAnalysisHref()).toBe(ROUTES.gameReviewAnalysis);
    expect(ROUTES.gameReviewAnalysis).toBe(`${ROUTES.gameReview}/analysis`);
  });

  it('ссылка с партией кладёт PGN в `?pgn=`, ссылка с id — в `?id=`', () => {
    expect(reviewAnalysisHref({ pgn: 'abc' })).toContain('?pgn=abc');
    expect(reviewAnalysisHref({ id: 'game-1' })).toBe(
      `${ROUTES.gameReviewAnalysis}?${ANALYSIS_ID_PARAM}=game-1`,
    );
  });

  it('партия сжимается тем же кодом, что у остальных ссылок на разбор', () => {
    
    const href = gameReviewHref(PGN);
    expect(href.startsWith(`${ROUTES.gameReviewAnalysis}?pgn=`)).toBe(true);
    expect(href).not.toContain('[Event');
  });

  it('id из адреса: мусор и пустое значение — `null`', () => {
    expect(readAnalysisIdParam(`?${ANALYSIS_ID_PARAM}=abc`)).toBe('abc');
    expect(readAnalysisIdParam(`?${ANALYSIS_ID_PARAM}=`)).toBeNull();
    expect(readAnalysisIdParam('')).toBeNull();
  });
});
