import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { Router } from 'wouter';
import { describe, expect, it } from 'vitest';
import { START_FEN } from '@/lib/board-setup';
import { useEditorScreen } from '@/features/editor/hooks/use-editor-screen';


function editor() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderHook(() => useEditorScreen(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>
        <Router>{children}</Router>
      </QueryClientProvider>
    ),
  });
}

describe('Редактор: фигура за доской', () => {
  it('унесённая за доску фигура снимается с доски', () => {
    
    const { result } = editor();
    act(() => {
      result.current.setup.placePiece('e4', 'P');
    });
    expect(result.current.board.fen).toContain('4P3');

    
    let accepted = false;
    act(() => {
      accepted = result.current.board.onPieceDropOutside('e4');
    });

    
    expect(accepted).toBe(true);
    expect(result.current.board.fen).toBe(START_FEN);
  });

  it('бросок мимо на пустую клетку ничего не меняет', () => {
    
    const { result } = editor();
    const before = result.current.board.fen;
    act(() => {
      result.current.board.onPieceDropOutside('e4');
    });

    
    expect(result.current.board.fen).toBe(before);
  });
});
