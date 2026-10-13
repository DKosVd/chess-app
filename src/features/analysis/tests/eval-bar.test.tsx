import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { EngineScore } from '@/features/engine/utils/engine-client';
import { whiteWinPercent } from '@/lib/eval-score';
import { EvalBarVertical } from '@/features/analysis/components/eval-bar';




const SCORE: EngineScore = { kind: 'cp', value: 34 };

function barOf(orientation: 'white' | 'black') {
  render(<EvalBarVertical score={SCORE} turn="w" orientation={orientation} />);
  return screen.getByRole('img');
}

describe('Полоса оценки: разворот доски', () => {
  it('белые снизу — заливка растёт от нижнего края', () => {
    
    const bar = barOf('white');

    
    expect(bar).not.toHaveClass('eval-bar-v-flipped');
    expect(bar.style.getPropertyValue('--eval-percent')).toBe(
      String(whiteWinPercent(SCORE.value) / 100),
    );
  });

  it('доска развёрнута (чёрные снизу) — полоса зеркалится', () => {
    
    const bar = barOf('black');

    
    
    expect(bar).toHaveClass('eval-bar-v-flipped');
    expect(bar.style.getPropertyValue('--eval-percent')).toBe(
      String(whiteWinPercent(SCORE.value) / 100),
    );
  });

  it('подпись для скринридера не зависит от разворота: она называет сторону', () => {
    
    const bar = barOf('black');

    
    expect(bar).toHaveAccessibleName(expect.stringContaining('+0.3'));
  });
});
