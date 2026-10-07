import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { waitForAnalysisPanel } from '@/test/analysis';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';




function firstSquare(): string | null {
  return document.querySelector('[data-square]')?.getAttribute('data-square') ?? null;
}


async function openFlipItem(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: STR.board.settingsMenu }));
  return screen.findByRole('button', { name: STR.board.flip });
}

describe('Анализ: переворот доски', () => {
  it('открывается стороной задачи из ссылки — решали за чёрных, чёрные снизу', async () => {
    
    await renderApp(`/analysis?orientation=black`);

    
    await waitForAnalysisPanel();
    expect(firstSquare()).toBe('h1');
  });

  it('переворачивает доску меню «три точки» и возвращает обратно', async () => {
    
    const user = userEvent.setup();
    await renderApp('/analysis');
    await waitForAnalysisPanel();
    expect(firstSquare()).toBe('a8');

    
    const flip = await openFlipItem(user);
    await user.click(flip);

    
    await waitFor(() => expect(firstSquare()).toBe('h1'));
    expect(flip).toHaveAttribute('aria-pressed', 'true');

    
    await user.click(flip);

    
    await waitFor(() => expect(firstSquare()).toBe('a8'));
    expect(flip).toHaveAttribute('aria-pressed', 'false');
  });
});
