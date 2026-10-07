import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Figure } from './figure';



describe('Метрика', () => {
  it('по умолчанию опорное число: чернила основного тона', () => {
    
    const { container, getByText } = render(<Figure value={1500} label="Тренировочный рейтинг" />);

    
    expect(container.querySelector('span')?.className).toContain('text-ink');
    expect(container.querySelector('span')?.className).toContain('figure');
    expect(getByText('Тренировочный рейтинг')).toBeInTheDocument();
  });

  it('muted читается тише опоры, но не ниже AA', () => {
    
    const { container } = render(<Figure value={18} label="дней за 30" tone="muted" />);

    
    expect(container.querySelector('span')?.className).toContain('text-ink-2');
  });

  it('ожидающая работа помечается живым тоном, а не акцентом', () => {
    
    const { container } = render(<Figure value={2} label="к повторению" tone="live" />);

    
    expect(container.querySelector('span')?.className).toContain('text-live-text');
    expect(container.querySelector('span')?.className).not.toContain('text-accent-text');
  });

  it('подпись не тонируется: цвет зовёт к числу, а не к пояснению', () => {
    
    const { container } = render(<Figure value={12} label="освоено" tone="muted" />);
    const spans = container.querySelectorAll('span');

    
    expect(spans[1]?.className).toContain('text-ink-3');
  });

  it('крупный кегль — тот же шаг шкалы, а не второй набор классов', () => {
    
    const big = render(<Figure value={1500} label="рейтинг" size="lg" />);
    const normal = render(<Figure value={1500} label="рейтинг" />);

    
    expect(big.container.querySelector('span')?.className).toContain('text-[1.75rem]');
    expect(normal.container.querySelector('span')?.className).toContain('text-[1.375rem]');
  });
});
