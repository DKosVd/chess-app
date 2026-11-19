import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentMove, moveNames, variationCount, waitForMoves } from '@/test/analysis';
import { clickSquare, hasPiece, pieceCount, playMoveAndWait } from '@/test/board';
import { expectEmptyMoveList } from '@/test/move-list';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from '@/features/analysis/constants';




async function openLine(line: string) {
  await renderApp(pgnHref(line));
  await waitForMoves();
}


function toStart() {
  fireEvent.click(screen.getByRole('button', { name: STR.gameHistory.toStart }));
}


function drawArrow(from: string, to: string) {
  const start = document.querySelector(`[data-square="${from}"]`);
  const end = document.querySelector(`[data-square="${to}"]`);
  if (!start || !end) throw new Error(`Клетки ${from}-${to} не найдены на доске`);
  fireEvent.mouseDown(start, { button: 2, buttons: 2 });
  fireEvent.mouseOver(end, { buttons: 2 });
  fireEvent.mouseUp(end, { button: 2, buttons: 0 });
}

describe('Анализ: свободная игра', () => {
  it('ход на доске попадает в список ходов', async () => {
    
    await renderApp('/analysis');
    await expectEmptyMoveList();

    
    
    expect(screen.queryByText(STR.board.turnWhite)).toBeNull();

    
    await playMoveAndWait('e2', 'e4');

    
    expect(screen.queryByText(STR.board.turnBlack)).toBeNull();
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
    await expectEmptyMoveList();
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

  it('левый клик по доске снимает нарисованную разметку, как на других досках', async () => {
    
    await renderApp('/analysis');
    await expectEmptyMoveList();
    const squareStyle = (square: string) =>
      document.querySelector(`[data-square="${square}"] > div`)?.getAttribute('style') ?? '';

    
    const circleSquare = document.querySelector('[data-square="d4"]');
    if (!circleSquare) throw new Error('Клетка d4 не найдена на доске');
    fireEvent.contextMenu(circleSquare);
    drawArrow('g1', 'f3');

    
    expect(document.querySelector('[data-arrow="g1-f3"]')).not.toBeNull();
    expect(squareStyle('d4')).toContain('inset');

    
    clickSquare('e2');

    
    expect(document.querySelector('[data-arrow="g1-f3"]')).toBeNull();
    expect(squareStyle('d4')).not.toContain('inset');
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
