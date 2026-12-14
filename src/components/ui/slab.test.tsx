import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Slab } from '@/components/ui/slab';


describe('Блок-плитка', () => {
  it('рисует грань и затухание под ней, цвет — из пропов', () => {
    
    const { container } = render(
      <Slab from="#445566" to="#334455" data-testid="slab">
        1
      </Slab>,
    );

    
    const slab = screen.getByTestId('slab');
    const svg = slab.querySelector('svg[data-slab-face]');
    expect(svg).not.toBeNull();
    expect(svg?.querySelectorAll('rect')).toHaveLength(2);
    expect(slab.querySelector('[data-slab-fade]')).not.toBeNull();

    
    expect(slab.style.getPropertyValue('--slab-from')).toBe('#445566');
    expect(slab.style.getPropertyValue('--slab-to')).toBe('#334455');

    
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('толщина и затухание по умолчанию выводятся из цвета грани', () => {
    
    const { container } = render(<Slab from="var(--surface-3)" to="var(--surface-2)" />);

    
    const slab = container.firstElementChild as HTMLElement;
    expect(slab.style.getPropertyValue('--slab-rim')).toContain('var(--slab-to)');
    expect(slab.style.getPropertyValue('--slab-fade')).toBe('var(--slab-from)');
  });

  it('затухание можно погасить своим цветом', () => {
    
    const { container } = render(<Slab from="#526437" to="#394C29" fade="#465A32" rim="#2F3F22" />);

    
    const slab = container.firstElementChild as HTMLElement;
    expect(slab.style.getPropertyValue('--slab-fade')).toBe('#465A32');
    expect(slab.style.getPropertyValue('--slab-rim')).toBe('#2F3F22');
  });
});
