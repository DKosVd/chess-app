import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskActions } from './task-actions';
import { TASK_ACTIONS, type TaskExit } from './constants';




function exitOf(overrides: Partial<TaskExit> = {}): TaskExit {
  return {
    label: 'К списку задач',
    onExit: vi.fn(),
    ...overrides,
  };
}

describe('Действия задачи', () => {
  it('кнопка появляется только у переданного действия', () => {
    
    render(<TaskActions exit={exitOf()} />);

    
    expect(screen.getByRole('button', { name: 'К списку задач' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: TASK_ACTIONS.skip })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: TASK_ACTIONS.reveal })).not.toBeInTheDocument();
  });

  it('пропуск и показ решения срабатывают сразу, без диалогов', async () => {
    
    const user = userEvent.setup();
    const onSkip = vi.fn();
    const onReveal = vi.fn();
    render(<TaskActions onSkip={onSkip} onReveal={onReveal} exit={exitOf()} />);

    
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.skip }));
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.reveal }));

    
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onReveal).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('выход уводит сразу: подтверждения нет', async () => {
    
    const user = userEvent.setup();
    const exit = exitOf();
    render(<TaskActions exit={exit} />);

    
    await user.click(screen.getByRole('button', { name: exit.label }));

    
    expect(exit.onExit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('во время отправки итога пропуск и решение недоступны, а выход — доступен', () => {
    
    render(<TaskActions onSkip={vi.fn()} onReveal={vi.fn()} exit={exitOf()} disabled />);

    
    expect(screen.getByRole('button', { name: TASK_ACTIONS.skip })).toBeDisabled();
    expect(screen.getByRole('button', { name: TASK_ACTIONS.reveal })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'К списку задач' })).toBeEnabled();
  });
});
