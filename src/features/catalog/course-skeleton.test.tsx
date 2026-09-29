import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { CourseSkeleton } from './course-skeleton';



describe('Ожидание курса', () => {
  it('стоит на форме списка линий: возврат, шапка, видео и строки', () => {
    
    render(<CourseSkeleton />);

    
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
    expect(document.querySelector('span[class*="text-[26px]"]')).not.toBeNull();
    
    expect(document.querySelector('div[class*="aspect-video"]')).not.toBeNull();
    const rows = document.querySelectorAll('li[class*="bg-surface"][class*="border-border"]');
    expect(rows.length).toBe(3);
  });

  it('ни доски, ни плиток позиций на первом экране не обещает', () => {
    
    render(<CourseSkeleton />);

    
    expect(document.querySelector('[data-board-skeleton]')).toBeNull();
    expect(document.querySelector('div[class*="aspect-square"]')).toBeNull();
  });
});
