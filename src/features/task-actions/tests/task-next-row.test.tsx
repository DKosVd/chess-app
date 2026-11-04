import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskNextRow } from '@/features/task-actions/components/task-next-row';
import { START_FEN } from '@/lib/board-setup';
import { STR } from '@/ui/strings';


describe('Ряд продолжения', () => {
  it('«Дальше» и «Анализ» стоят в одном ряду и делят ширину поровну', async () => {
    
    const user = userEvent.setup();
    const onNext = vi.fn();
    render(<TaskNextRow onNext={onNext} label={STR.session.next} analysis={{ fen: START_FEN }} />);

    
    const next = screen.getByRole('button', { name: STR.session.next });
    const analysis = screen.getByRole('link', {
      name: STR.analysisBoard.openInAnalysisShort,
    });
    expect(next.parentElement).toBe(analysis.parentElement);
    expect(next.parentElement).toHaveClass('w-full');
    expect(next.parentElement).toHaveClass('flex-wrap');
    expect(next).toHaveClass('flex-1');
    expect(analysis).toHaveClass('flex-1');
    
    expect(analysis).toHaveAttribute('href', expect.stringContaining('fen='));

    
    await user.click(next);

    
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('без разбора «Дальше» занимает всю ширину один', () => {
    
    render(<TaskNextRow onNext={vi.fn()} label={STR.drills.next} />);

    
    expect(screen.queryByRole('link', { name: STR.analysisBoard.openInAnalysisShort })).toBeNull();
    expect(screen.getByRole('button', { name: STR.drills.next })).toHaveClass('flex-1');
  });
});
