import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThresholdBar } from '@/features/gamification/components/threshold-bar';
import { STR } from '@/ui/strings';
import { fill } from '@/features/gamification/utils/format';

describe('ThresholdBar', () => {
  it('показывает вес дня и обе границы значками', () => {
    render(<ThresholdBar weightDone={63} threshold={70} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '63');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuetext', '63% · до зачёта 7%');
    expect(
      screen.getByLabelText(fill(STR.gamification.day.thresholdStreakAria, { threshold: 70 })),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(STR.gamification.day.thresholdRewardAria)).toBeInTheDocument();
    expect(screen.queryByText('Порог 70%')).toBeNull();
  });

  it('после порога оставляет ноль до зачёта, а не отрицательное число', () => {
    render(<ThresholdBar weightDone={100} threshold={70} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      '100% · до зачёта 0%',
    );
  });
});
