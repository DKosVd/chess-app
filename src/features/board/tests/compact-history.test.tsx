import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HistoryPanel } from '@/features/board/components/history-panel';
import { STR } from '@/ui/strings';
import type { MoveListToken } from '@/lib/move-tree';


const TOKENS: MoveListToken[] = [
  { kind: 'number', text: '1.' },
  { kind: 'move', nodeId: 'ply:1', san: 'e4', ply: 1, depth: 0 },
  { kind: 'move', nodeId: 'ply:2', san: 'e5', ply: 2, depth: 0 },
];


function stubMobileViewport() {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  delete (window as { matchMedia?: unknown }).matchMedia;
});

function renderMobilePanel({ onJump = vi.fn(), onPrev = vi.fn(), onNext = vi.fn() } = {}) {
  stubMobileViewport();
  render(
    <HistoryPanel
      list={{
        tokens: TOKENS,
        currentId: 'ply:2',
        onJump,
        title: STR.gameHistory.title,
        
        header: <button type="button">Движок</button>,
      }}
      nav={{ canPrev: true, canNext: false, onPrev, onNext }}
    />,
  );
  return { onJump, onPrev, onNext };
}

describe('Панель ходов на телефоне: одна строка', () => {
  it('ходы и перемотка стоят в одной строке, высокой рамки списка нет', () => {
    
    renderMobilePanel();

    
    expect(screen.getByRole('group', { name: STR.gameHistory.title })).toBeInTheDocument();
    expect(screen.getByText('1. e4')).toBeInTheDocument();
    expect(screen.getByText('e5')).toBeInTheDocument();
    expect(document.querySelector('ol')).toBeNull();
  });

  it('листает назад и вперёд кнопками по краям строки', async () => {
    
    const { onPrev, onNext } = renderMobilePanel();
    const user = userEvent.setup();

    
    await user.click(screen.getByRole('button', { name: STR.gameHistory.prevMove }));
    expect(onPrev).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: STR.gameHistory.nextMove })).toBeDisabled();
    expect(onNext).not.toHaveBeenCalled();
  });

  it('шапка списка (панель движка) стоит под строкой, а не в ней', () => {
    
    renderMobilePanel();

    
    
    const strip = screen.getByRole('group', { name: STR.gameHistory.title });
    expect(within(strip).queryByRole('button', { name: 'Движок' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Движок' })).toBeInTheDocument();
  });

  it('клик по ходу ставит его позицию', async () => {
    
    const { onJump } = renderMobilePanel();

    
    await userEvent.setup().click(screen.getByText('1. e4'));

    
    expect(onJump).toHaveBeenCalledWith('ply:1');
  });
});
