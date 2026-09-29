import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './button';



describe('Кнопка', () => {
  it('во время отправки становится недоступной и говорит об этом состоянием', () => {
    
    render(<Button loading>Войти</Button>);
    const button = screen.getByRole('button');

    
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('подпись не подменяется текстом загрузки', () => {
    
    render(<Button loading>Войти</Button>);

    
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument();
  });

  it('в покое не несёт ни индикатора, ни состояния загрузки', () => {
    
    render(<Button>Войти</Button>);
    const button = screen.getByRole('button');

    
    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute('aria-busy');
  });
});
