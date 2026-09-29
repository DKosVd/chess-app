import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tooltip } from './tooltip';


describe('Подсказка', () => {
  it('имя элемента не подменяется: подсказка рядом с accessible name', async () => {
    
    const user = userEvent.setup();
    render(
      <Tooltip label="Настройки движка">
        <button type="button" aria-label="Настройки">
          ⚙
        </button>
      </Tooltip>,
    );

    
    const button = screen.getByRole('button', { name: 'Настройки' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    
    expect(button).not.toHaveAttribute('title');

    
    await user.tab();

    
    expect(button).toHaveFocus();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Настройки движка');
    expect(button).toHaveAccessibleName('Настройки');
  });

  it('подсказка — отдельный слой снаружи контейнера, обёртка разметку не двигает', async () => {
    
    render(
      <div data-testid="row" className="flex">
        <Tooltip label="Перевернуть доску">
          <button type="button" aria-label="Перевернуть доску">
            ⇅
          </button>
        </Tooltip>
      </div>,
    );

    
    expect(screen.getByTestId('row').children).toHaveLength(1);
    expect(screen.getByTestId('row').firstElementChild).toBe(
      screen.getByRole('button', { name: 'Перевернуть доску' }),
    );
  });
});
