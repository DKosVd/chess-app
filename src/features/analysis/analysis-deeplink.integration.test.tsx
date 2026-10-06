import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentMove, moveNames } from '@/test/analysis';
import { hasPiece, pieceCount } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { fenHref, pgnHref } from './constants';



describe('Анализ: ссылка на разбор', () => {
  it('ссылка на линию открывает её конец, а адрес очищает', async () => {
    
    await renderApp(pgnHref('1. e4 e5'));

    
    expect(await screen.findByText(STR.analysisBoard.movesTitle)).toBeInTheDocument();
    expect(moveNames()).toEqual(['e4', 'e5']);
    expect(currentMove()).toBe('e5');
    expect(hasPiece('e5')).toBe(true);
    expect(hasPiece('e2')).toBe(false);

    
    expect(window.location.search).toBe('');
  });

  it('разметка PGN из комментария рисуется на доске: стрелки и клетки', async () => {
    
    await renderApp(pgnHref('1. e4 e5 2. Nf3 { [%cal Gg1f3] [%csl Gd4] }'));

    
    expect(await screen.findByText(STR.analysisBoard.movesTitle)).toBeInTheDocument();
    expect(currentMove()).toBe('Nf3');
    expect(document.querySelector('path[marker-end*="g1-f3"]')).not.toBeNull();
    const layer = document.querySelector<HTMLElement>('[data-square="d4"] > div');
    expect(layer?.getAttribute('style')).toContain('radial-gradient');
  });

  it('ссылка на позицию ставит её без истории ходов', async () => {
    
    const fen = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';

    
    await renderApp(fenHref(fen));

    
    expect(await screen.findByText(STR.analysisBoard.movesEmpty)).toBeInTheDocument();
    expect(pieceCount()).toBe(3);
    expect(window.location.search).toBe('');
  });

  it('мусор в ссылке не попадает на доску, но и не молчит: ошибка словами', async () => {
    
    await renderApp(fenHref('не fen'));

    
    
    expect(await screen.findByText(STR.analysisBoard.movesEmpty)).toBeInTheDocument();
    expect(pieceCount()).toBe(32);
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.analysisBoard.linkBroken);
  });
});
