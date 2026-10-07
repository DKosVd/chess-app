import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Meter } from './meter';




const track = (container: HTMLElement) => container.querySelectorAll('span')[1];

describe('Шкала', () => {
  it('по умолчанию: утопленная дорожка на слое и заливка акцентом', () => {
    
    const { container, getByRole } = render(<Meter percent={40} label="План дня" />);
    const bar = getByRole('progressbar');

    
    expect(bar).toHaveAttribute('aria-valuenow', '40');
    expect(bar.className).toContain('bg-surface-3');
    expect(track(container)?.className).toContain('bg-accent');
  });

  it('на заливке акцента дорожка и заливка — из чернил области', () => {
    
    const { container, getByRole } = render(
      <Meter percent={40} label="План дня" tone="on-accent" />,
    );
    const bar = getByRole('progressbar');

    
    expect(bar.className).toContain('bg-accent-ink-2/30');
    expect(bar.className).not.toContain('bg-surface-3');
    expect(track(container)?.className).toContain('bg-accent-ink');
    expect(track(container)?.className).not.toContain('bg-accent/');
  });

  it('процент на области — тоже чернила области', () => {
    
    const onArea = render(<Meter percent={12} label="План дня" tone="on-accent" />);
    const onLayer = render(<Meter percent={12} label="План дня" />);

    
    expect(onArea.container.querySelector('.figure')?.className).toContain('text-accent-ink-2');
    expect(onLayer.container.querySelector('.figure')?.className).toContain('text-ink-2');
  });

  it('вне диапазона значение обрезается, а не выходит за дорожку', () => {
    
    const { getByRole } = render(<Meter percent={140} label="План дня" />);

    
    expect(getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  });
});
