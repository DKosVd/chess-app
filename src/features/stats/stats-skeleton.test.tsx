import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { StatsPageSkeleton } from './stats-skeleton';



describe('Ожидание статистики', () => {
  it('показывает все шесть карточек страницы и раздел показателей', () => {
    
    render(<StatsPageSkeleton />);

    
    const body = document.querySelector('div[class*="max-w-4xl"]');
    expect(body).not.toBeNull();
    expect(body?.querySelectorAll('div[class*="rounded-lg"][class*="bg-surface"]').length).toBe(6);
    
    expect(document.querySelectorAll('span[class*="text-[1.375rem]"]').length).toBeGreaterThan(4);
  });

  it('повторяет формы блоков: график, строки очереди, строки режимов, многогранник', () => {
    
    render(<StatsPageSkeleton />);

    
    expect(document.querySelector('div[class*="aspect-[320/120]"]')).not.toBeNull();
    expect(document.querySelector('li[class*="flex-wrap"]')).not.toBeNull();
    expect(document.querySelector('div[class*="last:border-b-0"]')).not.toBeNull();
    expect(
      document.querySelector('div[class*="rounded-full"][class*="aspect-square"]'),
    ).not.toBeNull();
  });

  it('объявляет загрузку один раз на страницу, а не по карточке', () => {
    
    render(<StatsPageSkeleton />);

    
    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
  });
});
