import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function firstSquare(): string | null {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? null;
}

describe('Анализ: переворот доски', () => {
  it('переворачивает доску и возвращает обратно', async () => {
    
    await renderApp('/analysis');
    await screen.findByText(STR.analysisBoard.movesTitle);
    expect(firstSquare()).toBe('a8');

    
    const flip = screen.getByRole('button', { name: STR.analysisBoard.flipBoard });
    fireEvent.click(flip);

    
    expect(firstSquare()).toBe('h1');
    expect(flip).toHaveAttribute('aria-pressed', 'true');

    
    fireEvent.click(flip);

    
    expect(firstSquare()).toBe('a8');
    expect(flip).toHaveAttribute('aria-pressed', 'false');
  });
});
