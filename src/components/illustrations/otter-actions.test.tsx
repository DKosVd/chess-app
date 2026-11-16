import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OtterActions } from './otter-actions';


describe('Действия выдры', () => {
  it('по умолчанию показывает базу и сохраняет анимацию дыхания', () => {
    render(<OtterActions />);

    const image = screen.getByRole('img', { name: 'Выдра улыбается и стоит с поднятыми лапами' });
    expect(image.tagName).toBe('svg');
    expect(image).toHaveAttribute('data-otter-mood', 'base');
    expect(image.querySelector('#idle animateTransform')).toBeInTheDocument();
    expect(image.querySelector('#ui')).toHaveStyle({ display: 'none' });
  });

  it('не теряет ни одной SMIL-анимации исходника', () => {
    render(<OtterActions />);
    const image = screen.getByRole('img', { name: 'Выдра улыбается и стоит с поднятыми лапами' });

    expect(image.querySelectorAll('animate')).toHaveLength(10);
    expect(image.querySelectorAll('animateTransform')).toHaveLength(3);
    expect(image.querySelectorAll('set')).toHaveLength(30);
  });

  it('запускает покадровую грусть пропом', () => {
    const { rerender } = render(<OtterActions />);
    const sadButton = document.querySelector('#btnSad');
    const onClick = vi.fn();
    sadButton?.addEventListener('click', onClick);

    rerender(<OtterActions mood="sad" />);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('img', { name: 'Выдра грустит и плачет' })).toHaveAttribute(
      'data-otter-mood',
      'sad',
    );
  });

  it('запускает покадровую радость пропом', () => {
    const { rerender } = render(<OtterActions />);
    const happyButton = document.querySelector('#btnHappy');
    const onClick = vi.fn();
    happyButton?.addEventListener('click', onClick);

    rerender(<OtterActions mood="happy" />);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('img', { name: 'Выдра радуется под конфетти' })).toHaveAttribute(
      'data-otter-mood',
      'happy',
    );
  });

  it('принимает класс поверхности', () => {
    render(<OtterActions className="max-w-sm" />);

    expect(
      screen.getByRole('img', { name: 'Выдра улыбается и стоит с поднятыми лапами' }),
    ).toHaveClass('max-w-sm');
  });
});
