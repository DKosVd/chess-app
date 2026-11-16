import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OtterSleep } from './otter-sleep';


describe('Спящая выдра', () => {
  it('рендерит весь SVG с доступным описанием', () => {
    
    render(<OtterSleep />);

    
    const image = screen.getByRole('img', { name: 'Спящая выдра' });
    expect(image.tagName).toBe('svg');
    expect(image).toHaveAttribute('viewBox', '0 0 960 960');
    expect(image.querySelector('#scene')).toBeInTheDocument();
  });

  it('принимает класс поверхности', () => {
    
    render(<OtterSleep className="max-w-sm" />);

    
    expect(screen.getByRole('img', { name: 'Спящая выдра' })).toHaveClass('max-w-sm');
  });
});
