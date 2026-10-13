import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { waitForAnalysisPanel, waitForMoves } from '@/test/analysis';
import { playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from '@/features/analysis/constants';




function queryOf(href: string | null): string {
  return new URL(href ?? '', 'https://example.test').search;
}

describe('Анализ: путь в оценку игры', () => {
  it('открытая партия даёт ссылку на оценку игры с тем же PGN', async () => {
    
    await renderApp(pgnHref('1. e4 e5'));
    await waitForMoves();

    
    const link = screen.getByRole('link', { name: new RegExp(STR.gameReview.openInReview, 'u') });
    expect(link.getAttribute('href')?.startsWith(`${ROUTES.gameReview}?`)).toBe(true);
    expect(queryOf(link.getAttribute('href'))).toBe(queryOf(pgnHref('1. e4 e5')));
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    
    expect(link).toHaveAccessibleName(new RegExp(STR.gameReview.openNewTab, 'u'));
  });

  it('на пустой доске ссылки нет: оценивать нечего', async () => {
    
    await renderApp(ROUTES.analysis);

    
    await waitForAnalysisPanel();
    expect(
      screen.queryByRole('link', { name: new RegExp(STR.gameReview.openInReview, 'u') }),
    ).toBeNull();
  });

  it('ход, сделанный в разборе, попадает в ссылку', async () => {
    
    await renderApp(ROUTES.analysis);
    await waitForAnalysisPanel();

    
    await playMoveAndWait('e2', 'e4');

    
    const link = screen.getByRole('link', { name: new RegExp(STR.gameReview.openInReview, 'u') });
    expect(queryOf(link.getAttribute('href'))).toBe(queryOf(pgnHref('1. e4')));
  });
});
