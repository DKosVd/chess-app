import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { MoveListToken } from '@/lib/move-tree';
import { STR } from '@/ui/strings';
import { BoardActionsProvider } from '@/features/board/components/board-actions';
import { HistoryPanel } from '@/features/board/components/history-panel';




const TOKENS: MoveListToken[] = [
  { kind: 'number', text: '1.' },
  { kind: 'move', nodeId: 'n-e4', san: 'e4', uci: 'e2e4', ply: 1, depth: 0 },
  { kind: 'move', nodeId: 'n-e5', san: 'e5', uci: 'e7e5', ply: 2, depth: 0 },
];


const NAV = { canPrev: false, canNext: false };


function comesBefore(first: Element, second: Element): boolean {
  return Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
}

describe('Панель ходов: список и перемотка', () => {
  it('ряд перемотки стоит под списком: он листает то, что выше', () => {
    
    render(<HistoryPanel list={{ tokens: TOKENS }} nav={{ ...NAV, onEnd: vi.fn() }} />);

    
    const list = screen.getByRole('list');
    const toEnd = screen.getByRole('button', { name: STR.gameHistory.toEnd });
    expect(comesBefore(list, toEnd)).toBe(true);
    expect(comesBefore(toEnd, list)).toBe(false);
  });

  it('список живой: ходы доезжают до строк и кликаются', () => {
    
    const onJump = vi.fn();

    
    render(<HistoryPanel list={{ tokens: TOKENS, onJump }} nav={{ ...NAV, onEnd: vi.fn() }} />);

    
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('button')).toHaveLength(2);
    expect(within(list).getByRole('button', { name: 'e4' })).toBeInTheDocument();
  });

  it('без перемотки панель остаётся списком: выключенных кнопок не бывает', () => {
    
    render(<HistoryPanel list={{ tokens: TOKENS }} />);

    
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: STR.gameHistory.toStart })).toBeNull();
    expect(screen.queryByRole('button', { name: STR.gameHistory.toEnd })).toBeNull();
  });

  it('без списка панель остаётся перемоткой: линейной задаче список лишний', () => {
    
    render(<HistoryPanel nav={{ ...NAV, onEnd: vi.fn() }} />);

    
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();
  });

  it('кнопка вида списка есть только у панели со списком', () => {
    
    const withList = render(
      <BoardActionsProvider>
        <HistoryPanel list={{ tokens: TOKENS }} />
      </BoardActionsProvider>,
    );

    
    expect(screen.getByRole('button', { name: STR.gameHistory.viewLabel })).toBeInTheDocument();
    withList.unmount();

    
    render(
      <BoardActionsProvider>
        <HistoryPanel nav={{ ...NAV, onEnd: vi.fn() }} />
      </BoardActionsProvider>,
    );

    
    
    expect(screen.queryByRole('button', { name: STR.gameHistory.viewLabel })).toBeNull();
    expect(screen.getByRole('button', { name: STR.board.sound })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: STR.gameHistory.toEnd })).toBeInTheDocument();
  });
});
