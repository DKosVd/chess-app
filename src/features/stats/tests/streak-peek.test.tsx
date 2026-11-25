import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StreakPeek } from '@/features/stats/components/streak-peek';
import { fill } from '@/features/gamification/utils/format';
import { STR } from '@/ui/strings';


describe('Блок Elo на главной', () => {
  it('округляет рейтинг до целого и в подписи, и в доступном имени', () => {
    render(
      <StreakPeek history={[]} streak={0} rating={1423.123123123} radar={<span>фигура</span>} />,
    );

    expect(screen.getByText('1423')).toBeInTheDocument();
    expect(screen.queryByText(/1423\.123/u)).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: fill(STR.home.ratingPeekAria, { rating: '1423' }) }),
    ).toBeInTheDocument();
  });
});
