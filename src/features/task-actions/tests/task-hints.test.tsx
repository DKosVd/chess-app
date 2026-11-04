import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskHints } from '@/features/task-actions/components/task-hints';
import { TaskActions } from '@/features/task-actions/components/task-actions';
import { STR } from '@/ui/strings';


const HINT_BUTTON = '[data-hint-step]';


function hintButton(): HTMLElement {
  const button = document.querySelector<HTMLElement>(HINT_BUTTON);
  if (!button) throw new Error('Кнопки подсказки нет');
  return button;
}

describe('Подсказки задачи', () => {
  it('кнопка есть только у переданной ступени', () => {
    
    render(<TaskHints onWords={vi.fn()} />);

    
    expect(screen.getByRole('button', { name: STR.session.hintWords })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: STR.session.hintHighlight }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: STR.session.hintMoveShort }),
    ).not.toBeInTheDocument();
  });

  it('ступени идут по одной на месте: подсказка → словами → ход', async () => {
    
    const user = userEvent.setup();
    const onHighlight = vi.fn();
    const onWords = vi.fn();
    const onMove = vi.fn();
    render(<TaskHints onHighlight={onHighlight} onWords={onWords} onMove={onMove} />);

    
    const first = screen.getByRole('button', { name: STR.session.hintHighlight });
    expect(document.querySelectorAll(HINT_BUTTON)).toHaveLength(1);
    expect(first).toHaveAttribute('data-hint-step', 'highlight');
    
    expect(first.querySelector('svg[aria-hidden="true"]')).not.toBeNull();

    
    await user.click(first);

    
    expect(onHighlight).toHaveBeenCalledTimes(1);
    const words = hintButton();
    expect(words).toBe(first);
    expect(words).toHaveAccessibleName(STR.session.hintWords);
    expect(
      screen.queryByRole('button', { name: STR.session.hintMoveShort }),
    ).not.toBeInTheDocument();

    
    await user.click(words);

    
    
    expect(onWords).toHaveBeenCalledTimes(1);
    const move = hintButton();
    expect(move).toHaveAccessibleName(STR.session.hintMoveShort);

    
    await user.click(move);

    
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(document.querySelector(HINT_BUTTON)).toBeNull();
  });

  it('все ступени одной ширины и одной ступени: ряд не прыгает', async () => {
    
    const user = userEvent.setup();
    render(<TaskHints onHighlight={vi.fn()} onMove={vi.fn()} />);

    
    const first = hintButton();
    expect(first).toHaveClass('min-w-28');
    expect(first).toHaveClass('h-control-sm');

    
    await user.click(first);

    
    const next = hintButton();
    expect(next).toHaveClass('min-w-28');
    expect(next).toHaveClass('h-control-sm');
    expect(next.parentElement).toBe(first.parentElement);
    expect(next.parentElement).toHaveClass('flex-wrap');
  });

  it('подсказки и действия задачи — одной ступени (40 px)', () => {
    
    render(
      <>
        <TaskHints onHighlight={vi.fn()} onWords={vi.fn()} onMove={vi.fn()} />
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
