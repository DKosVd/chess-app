import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './badge';



describe('Плашка', () => {
  it('несёт текст: состояние читается словами, а не оттенком', () => {
    
    render(<Badge>Новая</Badge>);

    
    expect(screen.getByText('Новая')).toBeInTheDocument();
  });

  it('цвет берётся ролью: подложка и текст — из пары роли', () => {
    
    const { container } = render(<Badge variant="success">Решено</Badge>);
    const badge = container.firstElementChild;

    
    expect(badge?.className).toContain('bg-good-soft');
    expect(badge?.className).toContain('text-good-text');
    expect(badge?.className).toContain('border-good-edge');
  });

  it('premium — единственная золотая плашка, и она не заливка действия', () => {
    
    const { container } = render(<Badge variant="premium">LITE</Badge>);

    
    expect(container.firstElementChild?.className).toContain('bg-gold-soft');
    expect(container.firstElementChild?.className).toContain('text-gold-text');
  });

  it('размеры — из шкалы: подпись, обычная, крупная', () => {
    
    const small = render(<Badge size="sm">A</Badge>);
    const medium = render(<Badge size="md">B</Badge>);
    const large = render(<Badge size="lg">C</Badge>);

    
    expect(small.container.firstElementChild?.className).toContain('text-[11px]');
    expect(medium.container.firstElementChild?.className).toContain('text-[12px]');
    expect(large.container.firstElementChild?.className).toContain('text-[13px]');
  });

  it('по умолчанию — нейтральная: состояние без оценки не красится', () => {
    
    const { container } = render(<Badge>Новое</Badge>);

    
    expect(container.firstElementChild?.className).toContain('bg-surface-2');
    expect(container.firstElementChild?.className).toContain('text-ink-2');
  });
});
