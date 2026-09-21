import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskActions } from './task-actions';
import { TASK_ACTIONS, type TaskExit } from './constants';




function exitOf(overrides: Partial<TaskExit> = {}): TaskExit & { onConfirm: () => void } {
  return {
    label: 'К списку задач',
    confirm: 'Выйти? Текущая задача не будет зачтена.',
    onConfirm: vi.fn(),
    ...overrides,
  };
}

describe('Действия задачи', () => {
  it('кнопка появляется только у переданного действия', () => {
    
    render(<TaskActions exit={exitOf()} />);

    
    expect(screen.getByRole('button', { name: 'К списку задач' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: TASK_ACTIONS.skip })).not.toBeInTheDocument();
  });

  it('пропуск работает сразу, без подтверждения', async () => {
    
    const user = userEvent.setup();
    const onSkip = vi.fn();
    render(<TaskActions onSkip={onSkip} exit={exitOf()} />);

    
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.skip }));

    
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('выход сначала спрашивает и уводит только по «Да, выйти»', async () => {
    
    const user = userEvent.setup();
    const exit = exitOf();
    render(<TaskActions exit={exit} />);

    
    await user.click(screen.getByRole('button', { name: exit.label }));

    
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(exit.confirm)).toBeInTheDocument();
    expect(exit.onConfirm).not.toHaveBeenCalled();

    
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.exitLeave }));

    
    expect(exit.onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('«Остаться» и Escape закрывают диалог без выхода', async () => {
    
    const user = userEvent.setup();
    const exit = exitOf();
    render(<TaskActions exit={exit} />);

    
    await user.click(screen.getByRole('button', { name: exit.label }));
    await user.click(screen.getByRole('button', { name: TASK_ACTIONS.exitStay }));

    
    expect(exit.onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: exit.label }));
    await user.keyboard('{Escape}');

    
    expect(exit.onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('во время отправки итога пропуск недоступен, а выход — доступен', async () => {
    
    render(<TaskActions onSkip={vi.fn()} exit={exitOf()} disabled />);

    
    expect(screen.getByRole('button', { name: TASK_ACTIONS.skip })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'К списку задач' })).toBeEnabled();
  });
});
