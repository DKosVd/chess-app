import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ThresholdBar } from '@/features/gamification/components/threshold-bar';

describe('ThresholdBar', () => {
  it('показывает вес дня и подпись порога', () => {
    render(<ThresholdBar weightDone={63} threshold={70} />);

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '63');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuetext', '63% · до зачёта 7%');
    expect(screen.getByText('Порог 70%')).toBeInTheDocument();
  });

  it('после порога оставляет ноль до зачёта, а не отрицательное число', () => {
    render(<ThresholdBar weightDone={100} threshold={70} />);

    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuetext',
      '100% · до зачёта 0%',
    );
  });
});
