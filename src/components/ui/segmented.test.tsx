import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Segmented } from './segmented';



const OPTIONS = [
  { value: 'courses', label: 'Курсы' },
  { value: 'ideas', label: 'Идеи' },
  { value: 'games', label: 'Партии' },
] as const;


function setup(value: 'courses' | 'ideas' | 'games' = 'courses') {
  const onChange = vi.fn();
  render(<Segmented label="Разделы" options={OPTIONS} value={value} onChange={onChange} />);
  return { onChange };
}

describe('Сегментированный переключатель', () => {
  it('положения — вкладки с доступным именем дорожки, выбранное помечено состоянием', () => {
    
    setup();

    
    expect(screen.getByRole('tablist', { name: 'Разделы' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Курсы' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Идеи' })).toHaveAttribute('aria-selected', 'false');
  });

  it('в порядке табуляции одно положение — выбранное', () => {
    
    setup('ideas');

    
    expect(screen.getByRole('tab', { name: 'Идеи' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Курсы' })).toHaveAttribute('tabindex', '-1');
  });

  it('нажатие отдаёт значение наверх, а не хранит его внутри', async () => {
    
    const user = userEvent.setup();
    const { onChange } = setup();

    
    await user.click(screen.getByRole('tab', { name: 'Партии' }));

    
    expect(onChange).toHaveBeenCalledWith('games');
  });

  it('стрелки переходят между положениями и держат фокус в дорожке', () => {
    
    const { onChange } = setup('courses');
    const courses = screen.getByRole('tab', { name: 'Курсы' });
    courses.focus();

    
    fireEvent.keyDown(courses, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('ideas');

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Идеи' }), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('games');

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Партии' }), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('ideas');

    
    expect(screen.getByRole('tab', { name: 'Идеи' })).toHaveFocus();
  });

  it('Home и End ведут к краям дорожки', () => {
    
    const { onChange } = setup('ideas');

    
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Идеи' }), { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('games');

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Идеи' }), { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith('courses');
  });
});
