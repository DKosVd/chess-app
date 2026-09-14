import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { currentMove, moveButton, moveNames, variationCount } from '@/test/analysis';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';
import { pgnHref } from './constants';



const PROMOTE = STR.analysisBoard.movePromote;
const REMOVE = STR.analysisBoard.moveRemove;


async function openLine(line: string) {
  await renderApp(pgnHref(line));
  await screen.findByText(STR.analysisBoard.movesTitle);
}


async function openMenu(san: string) {
  fireEvent.contextMenu(moveButton(san));
  return screen.findByRole('menu', { name: `${STR.analysisBoard.moveMenuTitle} · ${san}` });
}

describe('Анализ: меню хода', () => {
  it('вариацию повышают до главной линии, не сдвигая вид', async () => {
    
    await openLine('1. e4 e5 (1... c5) 2. Nf3');
    expect(moveNames()).toEqual(['e4', 'e5', 'c5', 'Nf3']);
    expect(currentMove()).toBe('Nf3');

    
    const menu = await openMenu('c5');
    await userEvent.click(screen.getByRole('menuitem', { name: PROMOTE }));

    
    await waitFor(() => expect(moveNames()).toEqual(['e4', 'c5', 'e5', 'Nf3']));
    expect(variationCount()).toBe(1);
    expect(currentMove()).toBe('Nf3');
    expect(menu).not.toBeInTheDocument();
  });

  it('у главной линии повышения нет — пункт не показываем', async () => {
    
    await openLine('1. e4 e5 (1... c5) 2. Nf3');

    
    await openMenu('e5');

    
    expect(screen.getByRole('menuitem', { name: REMOVE })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: PROMOTE })).not.toBeInTheDocument();
  });

  it('удаление ветки уводит вид к родителю и возвращает фокус в список', async () => {
    
    await openLine('1. e4 e5 (1... c5 2. Nf3 Nc6) 2. Nf3');
    await userEvent.click(moveButton('c5'));
    expect(currentMove()).toBe('c5');

    
    await openMenu('c5');
    await userEvent.click(screen.getByRole('menuitem', { name: REMOVE }));

    
    await waitFor(() => expect(currentMove()).toBe('e4'));
    expect(variationCount()).toBe(0);
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
    await waitFor(() => expect(moveButton('e4')).toHaveFocus());
  });

  it('удаление чужой ветки не сдвигает вид', async () => {
    
    await openLine('1. e4 e5 (1... c5) 2. Nf3');
    expect(currentMove()).toBe('Nf3');

    
    await openMenu('c5');
    await userEvent.click(screen.getByRole('menuitem', { name: REMOVE }));

    
    await waitFor(() => expect(variationCount()).toBe(0));
    expect(moveNames()).toEqual(['e4', 'e5', 'Nf3']);
    expect(currentMove()).toBe('Nf3');
  });
});
