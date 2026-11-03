import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskHints } from '@/features/task-actions/components/task-hints';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { STR } from '@/ui/strings';


const HANDLERS = {
  onHighlight: vi.fn(),
  onWords: vi.fn(),
  onMove: vi.fn(),
};

describe('Подсказки задачи', () => {
  it('кнопка есть только у переданного действия', () => {
    
    render(<TaskHints onWords={vi.fn()} />);

    
    expect(screen.getByRole('button', { name: STR.session.hintWords })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: STR.session.hintHighlight }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.session.hintMove })).not.toBeInTheDocument();
  });

  it('три подсказки стоят одной строкой, одной формы, со значками', async () => {
    
    const user = userEvent.setup();
    const onMove = vi.fn();
    render(<TaskHints onHighlight={vi.fn()} onWords={vi.fn()} onMove={onMove} />);

    const buttons = [
      screen.getByRole('button', { name: STR.session.hintHighlight }),
      screen.getByRole('button', { name: STR.session.hintWords }),
      screen.getByRole('button', { name: STR.session.hintMove }),
    ];

    
    for (const button of buttons) {
      expect(button.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    }

    
    
    expect(buttons[0].parentElement).toBe(buttons[2].parentElement);
    expect(buttons[0].parentElement).toHaveClass('flex-wrap');

    
    await user.click(screen.getByRole('button', { name: STR.session.hintMove }));

    
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it('подсказки и действия задачи — одной ступени (40 px)', () => {
    
    render(
      <>
        <TaskHints {...HANDLERS} />
        <TaskActions onReveal={vi.fn()} onSkip={vi.fn()} />
      </>,
    );

    
    
    const hints = screen.getByRole('button', { name: STR.session.hintHighlight });
    const reveal = screen.getByRole('button', { name: STR.taskActions.reveal });
    const skip = screen.getByRole('button', { name: STR.session.skip });

    expect(hints).toHaveClass('h-control-sm');
    expect(reveal).toHaveClass('h-control-sm');
    expect(skip).toHaveClass('h-control-sm');
  });

  it('подсказок нет — ряда нет: пустой черты без кнопок не остаётся', () => {
    
    const { container } = render(<TaskHints />);

    
    expect(container).toBeEmptyDOMElement();
  });
});
