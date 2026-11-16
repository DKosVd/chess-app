import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OtterThink } from './otter-think';


describe('Задумчивая выдра', () => {
  it('рендерит SVG с доступным описанием', () => {
    render(<OtterThink />);

    const image = screen.getByRole('img', { name: 'Выдра задумалась, подперев морду лапой' });
    expect(image.tagName).toBe('svg');
    expect(image).toHaveAttribute('viewBox', '0 0 960 960');
  });

  it('не теряет ни одной анимации исходника', () => {
    render(<OtterThink />);

    const image = screen.getByRole('img', { name: 'Выдра задумалась, подперев морду лапой' });
    expect(image.querySelectorAll('animate')).toHaveLength(1);
    expect(image.querySelectorAll('animateTransform')).toHaveLength(1);
    expect(image.querySelector('animateTransform')).toHaveAttribute('type', 'scale');
  });

  it('принимает класс поверхности', () => {
    render(<OtterThink className="max-w-sm" />);

    expect(screen.getByRole('img', { name: 'Выдра задумалась, подперев морду лапой' })).toHaveClass(
      'max-w-sm',
    );
  });
});
