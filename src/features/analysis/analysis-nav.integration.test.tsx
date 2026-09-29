import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { currentMove } from '@/test/analysis';
import { expandPositionPanel } from '@/test/analysis-panel';
import { hasPiece } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from './constants';



const TO_END = STR.gameHistory.toEnd;
const TO_START = STR.gameHistory.toStart;
const PREV = STR.gameHistory.prevMove;
const NEXT = STR.gameHistory.nextMove;
const VARIATION_NEXT = STR.gameHistory.variationNext;
const VARIATION_PREV = STR.gameHistory.variationPrev;

function navButton(name: string): HTMLElement {
  return screen.getByRole('button', { name });
}


async function openLine(line: string) {
  await renderApp(pgnHref(line));
  await screen.findByText(STR.analysisBoard.movesTitle);
}

describe('Анализ: перемотка по дереву', () => {
  it('идёт по главной линии от начала до конца и обратно', async () => {
    
    await openLine('1. e4 e5 2. Nf3');
    expect(currentMove()).toBe('Nf3');
    expect(navButton(NEXT)).toBeDisabled();
    expect(navButton(TO_END)).toBeDisabled();

    
    fireEvent.click(navButton(TO_START));

    
    expect(currentMove()).toBeNull();
    expect(navButton(PREV)).toBeDisabled();
    expect(navButton(TO_START)).toBeDisabled();
    await waitFor(() => expect(hasPiece('e2')).toBe(true));
    expect(hasPiece('e4')).toBe(false);

    
    fireEvent.click(navButton(TO_END));
    expect(currentMove()).toBe('Nf3');

    
    fireEvent.click(navButton(PREV));
    expect(currentMove()).toBe('e5');
    fireEvent.click(navButton(NEXT));
    expect(currentMove()).toBe('Nf3');
  });

  it('переключает варианты только там, где есть альтернатива', async () => {
    
    await openLine('1. e4 e5 (1... c5)');
    expect(currentMove()).toBe('e5');
    expect(navButton(VARIATION_NEXT)).toBeEnabled();

    
    fireEvent.click(navButton(VARIATION_NEXT));
    expect(currentMove()).toBe('c5');

    
    fireEvent.click(navButton(VARIATION_PREV));
    expect(currentMove()).toBe('e5');
  });

  it('без альтернатив кнопки вариантов заблокированы', async () => {
    
    await openLine('1. e4 e5');

    
    expect(navButton(VARIATION_NEXT)).toBeDisabled();
    expect(navButton(VARIATION_PREV)).toBeDisabled();
  });
});

describe('Анализ: клавиши навигации', () => {
  it('стрелки и Home/End ведут по линии, ↑/↓ — по вариантам', async () => {
    
    await openLine('1. e4 e5 (1... c5)');
    expect(currentMove()).toBe('e5');

    
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(currentMove()).toBe('c5');
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(currentMove()).toBe('e5');

    
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(currentMove()).toBe('e4');
    fireEvent.keyDown(window, { key: 'Home' });
    expect(currentMove()).toBeNull();
    fireEvent.keyDown(window, { key: 'End' });
    expect(currentMove()).toBe('e5');
  });

  it('в поле ввода стрелки принадлежат тексту, а не доске', async () => {
    
    await openLine('1. e4 e5');
    expandPositionPanel();
    const field = screen.getByPlaceholderText(STR.analysisBoard.fenPlaceholder);
    field.focus();

    
    fireEvent.keyDown(field, { key: 'ArrowLeft' });
    fireEvent.keyDown(field, { key: 'Home' });

    
    expect(currentMove()).toBe('e5');
  });
});
