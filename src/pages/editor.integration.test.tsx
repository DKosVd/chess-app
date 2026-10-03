import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { palettePieceAria } from '@/features/editor/constants';
import { clickSquare, hasPiece, pieceCount } from '@/test/board';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function paletteLabels(): (string | null)[] {
  return screen
    .getAllByRole('group', { name: /фигуры$/ })
    .map((group) => group.getAttribute('aria-label'));
}


function firstSquare(): string | null {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? null;
}


async function openFlip(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
  return screen.findByRole('button', { name: STR.board.flip });
}

describe('Редактор доски', () => {
  it('открывается стартовой позицией: палитры по сторонам доски', async () => {
    
    await renderApp('/editor');
    await screen.findByRole('heading', { name: STR.editor.title });

    
    expect(pieceCount()).toBe(32);
    expect(paletteLabels()).toEqual([STR.editor.paletteBlack, STR.editor.paletteWhite]);
  });

  it('фигуру из палитры ставит клик по клетке, а убирает правый клик', async () => {
    
    const user = userEvent.setup();
    await renderApp('/editor');
    await screen.findByRole('heading', { name: STR.editor.title });

    
    await user.click(screen.getByRole('button', { name: palettePieceAria('r', 'w') }));
    clickSquare('d4');

    
    expect(pieceCount()).toBe(33);
    expect(hasPiece('d4')).toBe(true);

    
    const square = document.querySelector('[data-square="d4"]');
    if (!square) throw new Error('клетка d4 не найдена');
    fireEvent.contextMenu(square);

    
    expect(hasPiece('d4')).toBe(false);
    expect(pieceCount()).toBe(32);
  });

  it('корзина убирает фигуру кликом', async () => {
    
    const user = userEvent.setup();
    await renderApp('/editor');
    await screen.findByRole('heading', { name: STR.editor.title });

    
    await user.click(screen.getAllByRole('button', { name: STR.editor.trash })[0]);
    clickSquare('e2');

    
    expect(hasPiece('e2')).toBe(false);
    expect(pieceCount()).toBe(31);
  });

  it('переворот доски переставляет ряды палитры вместе с доской', async () => {
    
    const user = userEvent.setup();
    await renderApp('/editor');
    await screen.findByRole('heading', { name: STR.editor.title });
    expect(firstSquare()).toBe('a8');

    
    const flip = await openFlip(user);
    await user.click(flip);

    
    await waitFor(() => expect(firstSquare()).toBe('h1'));
    expect(paletteLabels()).toEqual([STR.editor.paletteWhite, STR.editor.paletteBlack]);
  });
});
