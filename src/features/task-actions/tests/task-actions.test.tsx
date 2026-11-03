import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { TASK_ACTIONS } from '@/features/task-actions/constants';


describe('Действия задачи', () => {
  it('кнопка появляется только у переданного действия', () => {
    
    render(<TaskActions onReveal={vi.fn()} />);

    
    expect(screen.getByRole('button', { name: TASK_ACTIONS.reveal })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: TASK_ACTIONS.skip })).not.toBeInTheDocument();
  });

  it('пропуск и показ решения срабатывают сразу, без диалогов', async () => {
    
    const user = userEvent.setup();
    const onSkip = vi.fn();
    const onReveal = vi.fn();
    render(<TaskActions onSkip={onSkip} onReveal={onReveal} />);

    
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.skip }));
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.reveal }));

    
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onReveal).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('во время отправки итога пропуск и решение недоступны: повтор отправил бы итог', () => {
    
    render(<TaskActions onSkip={vi.fn()} onReveal={vi.fn()} disabled />);

    
    expect(screen.getByRole('button', { name: TASK_ACTIONS.skip })).toBeDisabled();
    expect(screen.getByRole('button', { name: TASK_ACTIONS.reveal })).toBeDisabled();
  });

  it('одна форма, но свой тон у роли: акцентный показ решения и «осторожный» пропуск', () => {
    
    render(<TaskActions onSkip={vi.fn()} onReveal={vi.fn()} />);

    const reveal = screen.getByRole('button', { name: TASK_ACTIONS.reveal });
    const skip = screen.getByRole('button', { name: TASK_ACTIONS.skip });

    
    
    for (const button of [reveal, skip]) {
      expect(button.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    }

    
    
    
    
    
    
    expect(reveal).toHaveClass('bg-accent-soft');
    expect(reveal).toHaveClass('border-accent-edge');
    expect(skip).toHaveClass('bg-caution-soft');
    expect(skip).toHaveClass('border-caution-edge');
    expect(skip).toHaveClass('text-caution-text');

    
    
    expect(reveal.parentElement).toBe(skip.parentElement);
    expect(reveal.parentElement).toHaveClass('flex-wrap');

    
    
    expect(reveal).toHaveClass('h-control-sm');
    expect(skip).toHaveClass('h-control-sm');

    
    
    for (const button of [reveal, skip]) {
      expect(button).not.toHaveClass('flex-1');
    }

    
    
    expect(screen.queryByText('Действия')).not.toBeInTheDocument();
  });

  it('без действий ничего не рисуется — поверхность с одним выходом чистая', () => {
    
    const { container } = render(<TaskActions />);

    
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText('Действия')).not.toBeInTheDocument();
  });
});
