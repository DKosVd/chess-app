import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentMove, moveNames, variationCount } from '@/test/analysis';
import { hasPiece, pieceCount, playMoveAndWait } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from './constants';




async function openLine(line: string) {
  await renderApp(pgnHref(line));
  await screen.findByText(STR.analysisBoard.movesTitle);
}


function toStart() {
  fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
}

describe('Анализ: свободная игра', () => {
  it('ход на доске попадает в список ходов', async () => {
    
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesEmpty);

    
    expect(screen.getByText(STR.board.turnWhite)).toBeInTheDocument();

    
    await playMoveAndWait('e2', 'e4');

    
    expect(screen.getByText(STR.board.turnBlack)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4']);
    expect(currentMove()).toBe('e4');
    expect(hasPiece('e4')).toBe(true);
    expect(hasPiece('e2')).toBe(false);
    expect(pieceCount()).toBe(32);

    
    for (const square of ['e2', 'e4']) {
      const layer = document.querySelector(`[data-square="${square}"] > div`);
      expect(layer?.getAttribute('style')).toContain('--board-active-soft');
    }
  });

  it('подсветка хода следует за перемоткой: показывает ход показанной позиции', async () => {
    
    await openLine('1. e4 e5');
    const squareHtml = (square: string) =>
      document.querySelector(`[data-square="${square}"]`)?.innerHTML ?? '';

    
    toStart();
    fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.nextMove }));

    
    expect(currentMove()).toBe('e4');
    expect(squareHtml('e2')).toContain('--board-active-soft');
    expect(squareHtml('e4')).toContain('--board-active-soft');
    expect(squareHtml('e5')).not.toContain('--board-active-soft');
  });

  it('играть можно за обе стороны: ход чёрных продолжает линию', async () => {
    
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesEmpty);
    await playMoveAndWait('e2', 'e4');

    
    await playMoveAndWait('e7', 'e5');

    
    expect(moveNames()).toEqual(['e4', 'e5']);
    expect(currentMove()).toBe('e5');
    expect(variationCount()).toBe(0);
  });

  it('ход из прошлого создаёт вариацию, а не режет линию', async () => {
    
    await openLine('1. e4 e5');
    toStart();
    expect(currentMove()).toBeNull();

    
    await playMoveAndWait('d2', 'd4');

    
    expect(currentMove()).toBe('d4');
    expect(variationCount()).toBe(1);
    expect(moveNames()).toEqual(['e4', 'd4', 'e5']);

    
    expect(screen.getByRole('button', { name: STR.gameHistory.variationNext })).toBeEnabled();
  });

  it('повтор того же хода ведёт в существующий узел, а не плодит дубль', async () => {
    
    await openLine('1. e4 e5');
    toStart();
    await playMoveAndWait('d2', 'd4');
    toStart();

    
    await playMoveAndWait('e2', 'e4');

    
    expect(currentMove()).toBe('e4');
    expect(screen.getAllByRole('button', { name: 'e4' })).toHaveLength(1);
    expect(moveNames()).toEqual(['e4', 'd4', 'e5']);
    expect(variationCount()).toBe(1);
  });
});
