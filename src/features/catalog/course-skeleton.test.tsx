import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { COURSE_CARD_TEXT_LINE, COURSE_CARD_TITLE_LINE } from './constants';
import { CourseCardsSkeleton } from './course-cards-skeleton';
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

describe('Ожидание сетки курсов', () => {
  it('держит полосу обложки, плашку вида и по две строки текста', () => {
    
    const { container } = render(<CourseCardsSkeleton count={2} />);

    
    const cards = container.querySelectorAll('li > div');
    expect(cards).toHaveLength(2);
    for (const card of cards) {
      const band = card.firstElementChild;
      expect(band?.className).toContain('aspect-video');
      
      expect(band?.className).toContain('bg-surface-2');
      expect(band?.className).toContain('border-b');
      expect(card.className).toContain('overflow-hidden');
    }

    
    
    const lines = (textClass: string) =>
      container.querySelectorAll(`span[class*="${textClass}"]`).length;
    expect(lines(COURSE_CARD_TITLE_LINE)).toBe(4);
    expect(lines(COURSE_CARD_TEXT_LINE)).toBe(4);

    
    
    for (const card of cards) {
      expect(card.lastElementChild?.className).toContain('mt-auto');
      expect(card.querySelector('[data-shape="meter"]')).not.toBeNull();
      expect(card.querySelector('div[class*="w-full"][class*="h-control-sm"]')).not.toBeNull();
    }
  });
});
