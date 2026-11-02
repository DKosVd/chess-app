import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CourseColorGlyph } from '@/features/catalog/components/course-color-glyph';


const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const renderGlyph = (color: string, className?: string) =>
  render(
    <QueryClientProvider client={client}>
      <CourseColorGlyph color={color} className={className} />
    </QueryClientProvider>,
  );


const figures = (node: HTMLElement) =>
  Array.from(node.querySelectorAll('[data-figure]')).map((svg) => svg.getAttribute('data-figure'));

describe('Знак стороны курса', () => {
  it('за белых — белый король, за чёрных — чёрный', () => {
    
    expect(figures(renderGlyph('WHITE').container)).toEqual(['wK']);
    expect(figures(renderGlyph('BLACK').container)).toEqual(['bK']);
  });

  it('«за оба цвета» — оба короля рядом', () => {
    expect(figures(renderGlyph('BOTH').container)).toEqual(['wK', 'bK']);
  });

  it('незнакомое значение показывает оба цвета, а не пустоту', () => {
    
    expect(figures(renderGlyph('somestring').container)).toHaveLength(2);
  });

  it('размер задаётся классом: мета курса крупнее карточки каталога', () => {
    
    expect(renderGlyph('BLACK', 'size-6').container.querySelector('span.size-6')).not.toBeNull();
    expect(renderGlyph('BLACK', 'size-5').container.querySelector('span.size-5')).not.toBeNull();
  });
});
