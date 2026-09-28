import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { BoardSkeleton } from './board-skeleton';




function boardShape(): Element | null {
  return document.querySelector('[data-board-skeleton] div[aria-hidden="true"].aspect-square');
}

describe('Заглушка доски', () => {
  it('держит место доски квадратом и объявляет загрузку', () => {
    
    render(<BoardSkeleton />);

    
    expect(boardShape()).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(STR.common.loading);
  });

  it('стоит на сетке каркаса доски, а не на своей раскладке', () => {
    
    render(<BoardSkeleton />);

    
    const lattice = document.querySelector('[data-board-skeleton]');
    expect(lattice?.className).toContain('grid-cols-1');
    expect(lattice?.className).toContain('lg:grid-cols');
  });

  it('не выдаёт себя за настоящую доску', () => {
    
    render(<BoardSkeleton />);

    
    expect(document.querySelector('[data-play-board]')).toBeNull();
    expect(document.querySelector('[data-play-panel]')).toBeNull();
  });
});
