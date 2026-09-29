import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { ThemeTasksSkeleton } from './theme-skeleton';



describe('Ожидание темы дня', () => {
  it('показывает шапку со счётчиком и плитки задач', () => {
    
    render(<ThemeTasksSkeleton />);

    
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
    expect(document.querySelector('span[class*="text-[26px]"]')).not.toBeNull();
    expect(document.querySelector('div[class*="aspect-square"]')).not.toBeNull();
    expect(document.querySelector('div[class*="top-2 left-2"]')).not.toBeNull();
  });

  it('доску не обещает: она появляется только в прогоне', () => {
    
    render(<ThemeTasksSkeleton />);

    
    expect(document.querySelector('[data-board-skeleton]')).toBeNull();
    expect(document.querySelector('div[class*="18rem"]')).toBeNull();
  });
});
