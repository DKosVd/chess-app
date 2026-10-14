import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { STR } from '@/ui/strings';
import { TaskHints } from '@/features/task-actions/components/task-hints';


describe('Ряд подсказок задачи', () => {
  it('нет обработчика — нет кнопки', async () => {
    
    const onHighlight = vi.fn();

    
    const { container } = render(<TaskHints onHighlight={onHighlight} />);

    
    expect(container.querySelectorAll('button')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: STR.session.hintWords })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.session.hintMove })).not.toBeInTheDocument();

    
    await userEvent.setup().click(screen.getByRole('button', { name: STR.session.hintHighlight }));
    expect(onHighlight).toHaveBeenCalledTimes(1);
  });

  it('все три подсказки — одной строкой и одной формы', () => {
    
    render(<TaskHints onHighlight={vi.fn()} onWords={vi.fn()} onMove={vi.fn()} />);

    const buttons = [
      screen.getByRole('button', { name: STR.session.hintHighlight }),
      screen.getByRole('button', { name: STR.session.hintWords }),
      screen.getByRole('button', { name: STR.session.hintMove }),
    ];

    
    
    for (const button of buttons) {
      expect(button.parentElement).toBe(buttons[0].parentElement);
      expect(button).toHaveClass('border-border-strong');
      expect(button).toHaveClass('h-control-sm');
      expect(button.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    }

    
    
    expect(screen.queryByText('Подсказки')).not.toBeInTheDocument();
  });

  it('подсказок нет вовсе — нет и ряда', () => {
    
    const { container } = render(<TaskHints />);

    
    expect(container).toBeEmptyDOMElement();
  });
});
