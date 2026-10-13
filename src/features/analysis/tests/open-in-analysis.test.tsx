import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { AnalyzeButton } from '@/features/analysis/components/open-in-analysis';




const BLACK_TO_MOVE = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2';


function orientationOf(element: HTMLElement | null): string | null {
  const href = element?.getAttribute('href') ?? '';
  return new URL(href, 'http://x').searchParams.get('orientation');
}

describe('Ссылка «Анализировать»: сторона доски', () => {
  it('без явной стороны берёт её из позиции — ход чёрных, значит чёрные снизу', () => {
    
    render(<AnalyzeButton fen={BLACK_TO_MOVE} />);

    
    expect(
      orientationOf(screen.getByRole('link', { name: STR.analysisBoard.openInAnalysis })),
    ).toBe('black');
  });

  it('явная сторона важнее позиции: доска задачи отдаёт сторону задачи', () => {
    
    render(<AnalyzeButton fen={BLACK_TO_MOVE} orientation="white" />);

    
    expect(
      orientationOf(screen.getByRole('link', { name: STR.analysisBoard.openInAnalysis })),
    ).toBe('white');
  });
});
