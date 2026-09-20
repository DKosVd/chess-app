import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Каркас доски: метаинформация рядом с доской', () => {
  it('заголовок режима и подсказка о ходе стоят в правой колонке, а не над доской', async () => {
    
    
    await renderApp(ROUTES.analysis, { as: 'lite' });
    const heading = await screen.findByRole('heading', { name: STR.analysisBoard.title });

    
    const layout = document.querySelector<HTMLElement>('[data-play-layout]');
    const meta = document.querySelector<HTMLElement>('[data-play-meta]');
    expect(layout).not.toBeNull();
    expect(meta).not.toBeNull();

    
    
    expect(meta).toContainElement(heading);
    expect(meta).toContainElement(screen.getByText(STR.board.turnWhite));

    
    const boardCell = document.querySelector<HTMLElement>('[data-play-board]');
    expect(boardCell).not.toBeNull();
    expect(meta).not.toContainElement(boardCell);
    expect(layout).toContainElement(boardCell);
  });
});
