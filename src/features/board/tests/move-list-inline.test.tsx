import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { MoveListToken } from '@/lib/move-tree';
import { MoveList } from '@/features/board/components/move-list';
import { useBoardExtrasStore } from '@/features/board/hooks/board-extras-store';



const TOKENS: MoveListToken[] = [
  { kind: 'number', text: '1.' },
  { kind: 'move', nodeId: 'ply:1', san: 'e4', ply: 1, depth: 0 },
  { kind: 'move', nodeId: 'ply:2', san: 'e5', ply: 2, depth: 0 },
  { kind: 'comment', nodeId: 'ply:2', text: 'Захват центра.', placement: 'after', depth: 0 },
];


function renderInline(tokens: MoveListToken[] = TOKENS) {
  useBoardExtrasStore.getState().setListView('inline');
  const result = render(<MoveList tokens={tokens} />);
  useBoardExtrasStore.getState().setListView('table');
  return result;
}

describe('Список ходов: комментарий в строчной нотации', () => {
  it('комментарий виден как комментарий: курсив, вторичный тон, фигурные скобки', () => {
    
    renderInline();

    
    const note = screen.getByText('Захват центра.').closest('[data-move-note]');
    expect(note).not.toBeNull();
    expect(note).toHaveClass('italic');
    expect(note).toHaveClass('text-ink-2');
    
    
    expect(note).not.toHaveClass('font-mono');
    expect(screen.getByText('e4').closest('[data-move-note]')).toBeNull();
  });

  it('скобки рисуют границу, но не читаются вслух', () => {
    
    renderInline();

    
    
    const note = screen.getByText('Захват центра.').closest('[data-move-note]');
    expect(note).not.toBeNull();
    expect(note?.textContent).toBe('{Захват центра.}');
    const braces = note?.querySelectorAll('[aria-hidden="true"]');
    expect(braces?.length).toBe(2);
  });

  it('комментарий ветки тише комментария главной линии', () => {
    
    const branch: MoveListToken[] = [
      { kind: 'number', text: '1.' },
      { kind: 'move', nodeId: 'ply:1', san: 'e4', ply: 1, depth: 0 },
      { kind: 'open' },
      { kind: 'move', nodeId: 'alt:1', san: 'd4', ply: 1, depth: 1 },
      { kind: 'comment', nodeId: 'alt:1', text: 'Своя игра.', placement: 'after', depth: 1 },
      { kind: 'close' },
    ];

    
    renderInline(branch);

    
    const note = screen.getByText('Своя игра.').closest('[data-move-note]');
    expect(note).toHaveClass('text-ink-3');
  });
});
