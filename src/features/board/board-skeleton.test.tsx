import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import { BoardSkeleton } from './board-skeleton';
import { BOARD_COLUMN, BOARD_GRID } from './board-layout';
import { NAV_BUTTON, NAV_TRACK } from './game-history';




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
    expect(lattice?.className).toContain(BOARD_GRID);
    expect(lattice?.className).toContain(BOARD_COLUMN);
  });

  it('повторяет блоки поверхности: мету, перемотку, список ходов и действия', () => {
    
    render(<BoardSkeleton />);

    
    
    expect(document.querySelector('div[class*="size-8"]')).not.toBeNull();
    expect(NAV_TRACK).toContain('rounded-lg');
    expect(NAV_BUTTON).toContain('h-11 w-11');
    expect(document.querySelectorAll(`div[class*="${NAV_BUTTON}"]`).length).toBe(6);
    expect(document.querySelector('span[class*="text-[13px]"]')).not.toBeNull();
  });

  it('не выдаёт себя за настоящую доску', () => {
    
    render(<BoardSkeleton />);

    
    expect(document.querySelector('[data-play-board]')).toBeNull();
    expect(document.querySelector('[data-play-panel]')).toBeNull();
  });
});
