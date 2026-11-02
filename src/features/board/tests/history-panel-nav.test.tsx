import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { STR } from '@/ui/strings';
import type { MoveListToken } from '@/lib/move-tree';


const TOKENS: MoveListToken[] = [
  { kind: 'number', text: '1.' },
  { kind: 'move', nodeId: 'ply:1', san: 'e4', ply: 1, depth: 0 },
  { kind: 'move', nodeId: 'ply:2', san: 'e5', ply: 2, depth: 0 },
];

const NAV = {
  canPrev: true,
  canNext: true,
  onStart: vi.fn(),
  onPrev: vi.fn(),
  onNext: vi.fn(),
  onEnd: vi.fn(),
  ply: 2,
};

describe('Панель ходов: перемотка — низ списка', () => {
  it('ряд кнопок стоит внутри рамки списка, а не отдельным блоком под ней', () => {
    
    render(
      <HistoryPanel
        list={{ tokens: TOKENS, currentId: 'ply:2', onJump: vi.fn(), title: STR.gameHistory.title }}
        nav={NAV}
      />,
    );

    
    expect(document.querySelector('[data-move-list]')).toContainElement(
      screen.getByRole('button', { name: STR.gameHistory.toEnd }),
    );
    
    expect(screen.getAllByRole('button', { name: STR.gameHistory.prevMove })).toHaveLength(1);
  });

  it('без списка (линейное решение) перемотка остаётся своим рядом', () => {
    
    render(<HistoryPanel nav={NAV} />);

    
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();
    expect(document.querySelector('[data-move-list]')).toBeNull();
  });
});
