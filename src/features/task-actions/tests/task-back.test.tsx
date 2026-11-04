import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskBack } from '@/features/task-actions/components/task-back';
import type { TaskExit } from '@/features/task-actions/constants';




function exitOf(overrides: Partial<TaskExit> = {}): TaskExit {
  return { label: 'К списку задач', onExit: vi.fn(), ...overrides };
}

describe('Возврат к списку задач', () => {
  it('уводит сразу: подтверждения нет', async () => {
    
    const user = userEvent.setup();
    const exit = exitOf();
    render(<TaskBack exit={exit} />);

    
    await user.click(screen.getByRole('button', { name: exit.label }));

    
    expect(exit.onExit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('подпись «куда ведём» остаётся именем кнопки и подсказкой', () => {
    
    render(<TaskBack exit={exitOf({ label: 'Выйти из челленджа' })} />);

    const button = screen.getByRole('button', { name: 'Выйти из челленджа' });

    
    expect(button).toHaveAttribute('title', 'Выйти из челленджа');
    expect(button).toHaveTextContent('Выйти из челленджа');
  });

  it('иконка на месте и скрыта от скринридера', () => {
    
    render(<TaskBack exit={exitOf()} />);

    
    expect(
      screen
        .getByRole('button', { name: 'К списку задач' })
        .querySelector('svg[aria-hidden="true"]'),
    ).not.toBeNull();
  });

  it('на широком экране — крупный круг с крупной стрелкой', () => {
    
    render(<TaskBack exit={exitOf()} />);

    
    
    
    const button = screen.getByRole('button', { name: 'К списку задач' });
    expect(button).toHaveClass('lg:size-14');
    expect(button).toHaveClass('[&_svg]:size-7');
    expect(button.className).toContain('bg-surface-2');
  });
});
