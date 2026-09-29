import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { Loader, LoadingArea } from './loader';


describe('Ожидание: loader', () => {
  it('объявляет загрузку словами и прячет спиннер от скринридера', () => {
    
    render(<Loader />);

    
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText(STR.common.loading)).toBeInTheDocument();
    expect(screen.getByRole('status').querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('крутится только там, где движение не запрещено системой', () => {
    
    const { container } = render(<Loader size="lg" />);

    
    const spinner = container.querySelector('svg');
    expect(spinner?.getAttribute('class')).toContain('motion-safe:animate-spin');
    expect(spinner?.getAttribute('class')).toContain('size-8');
  });

  it('область ожидания центрирует лоадер и держит место будущего блока', () => {
    
    render(<LoadingArea size="sm" label="Загрузка курса" />);

    
    const status = screen.getByRole('status');
    expect(status.parentElement?.className).toContain('items-center');
    expect(status.parentElement?.className).toContain('min-h-32');
    expect(screen.getByText('Загрузка курса')).toBeInTheDocument();
  });
});
