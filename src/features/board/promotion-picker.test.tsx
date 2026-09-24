import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MINIMAL_PIECES } from '@/features/board-prefs/piece-sets/minimal';
import { STR } from '@/ui/strings';
import { PromotionPicker } from './promotion-picker';




function picker(color: 'w' | 'b' = 'w') {
  const onPick = vi.fn();
  const onCancel = vi.fn();
  render(<PromotionPicker color={color} onPick={onPick} onCancel={onCancel} />);
  return { onPick, onCancel };
}

describe('Доска: панель превращения', () => {
  it('рисует фигуры набора доски, а без него — библиотечные', () => {
    
    const { unmount } = render(
      <PromotionPicker color="w" pieces={MINIMAL_PIECES} onPick={vi.fn()} onCancel={vi.fn()} />,
    );

    
    expect(document.querySelectorAll('svg[data-piece-set="minimal"]')).toHaveLength(4);
    unmount();

    
    render(<PromotionPicker color="w" onPick={vi.fn()} onCancel={vi.fn()} />);

    
    expect(document.querySelectorAll('svg[data-piece-set="minimal"]')).toHaveLength(0);
    expect(screen.getByRole('button', { name: STR.board.promotionQueen })).toBeInTheDocument();
  });

  it('предлагает все четыре фигуры и подписана для скринридера', () => {
    
    picker();

    
    expect(screen.getByRole('dialog', { name: STR.board.promotion })).toBeInTheDocument();
    for (const label of [
      STR.board.promotionQueen,
      STR.board.promotionRook,
      STR.board.promotionBishop,
      STR.board.promotionKnight,
    ]) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument();
    }
  });

  it('выбор фигуры отдаёт её кодом (q/r/b/n)', () => {
    
    const { onPick } = picker();

    
    fireEvent.click(screen.getByRole('button', { name: STR.board.promotionRook }));
    fireEvent.click(screen.getByRole('button', { name: STR.board.promotionKnight }));

    expect(onPick.mock.calls.map((call) => call[0])).toEqual(['r', 'n']);
  });

  it('отмена работает и кнопкой, и кликом мимо панели', () => {
    
    const { onCancel, onPick } = picker();

    
    fireEvent.click(screen.getByRole('button', { name: STR.board.promotionCancel }));

    
    fireEvent.click(screen.getByRole('dialog', { name: STR.board.promotion }));

    
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onPick).not.toHaveBeenCalled();
  });

  it('клик внутри панели не считается отказом', () => {
    
    const { onCancel } = picker('b');

    
    fireEvent.click(screen.getByRole('group', { name: STR.board.promotion }));

    
    expect(onCancel).not.toHaveBeenCalled();
  });
});
