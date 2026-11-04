import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RatingChangeLine } from '@/features/plan/components/rating-change-line';


describe('Строка шага рейтинга', () => {
  it('округляет траекторию и шаг до целых', () => {
    
    render(
      <RatingChangeLine
        change={{
          category: 'TACTICS',
          ratingBefore: 1183.9981241826576,
          ratingAfter: 1128.4452230997508,
        }}
      />,
    );

    
    const line = screen.getByText(/Рейтинг/u).closest('p');
    expect(line).toHaveTextContent('1184');
    expect(line).toHaveTextContent('1128');
    expect(line).toHaveTextContent('−56');
    expect(line?.textContent).not.toMatch(/1183\.|1128\./u);
  });
});
