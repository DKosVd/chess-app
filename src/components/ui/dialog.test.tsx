import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog, DialogClose, DialogContent, DialogTitle } from './dialog';


function Harness({
  onClose = vi.fn(),
  outsideClick,
}: {
  onClose?: () => void;
  outsideClick?: 'close' | 'keep';
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Открыть
      </button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next) onClose();
          setOpen(next);
        }}
      >
        <DialogContent outsideClick={outsideClick}>
          <DialogTitle>Выбор фигуры</DialogTitle>
          <button type="button">Ферзь</button>
          <DialogClose>
            <button type="button">Отмена</button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}

describe('Модальный слой', () => {
  it('называет себя, объявляет модальным и забирает фокус внутрь', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);

    
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    const dialog = screen.getByRole('dialog', { name: 'Выбор фигуры' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    
    expect(screen.queryByRole('button', { name: 'Открыть' })).not.toBeInTheDocument();

    
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('таб не выходит из слоя: фон недостижим, пока слой открыт', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    for (let step = 0; step < 5; step += 1) await user.tab();

    
    const dialog = screen.getByRole('dialog', { name: 'Выбор фигуры' });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('Esc, кнопка и клик мимо панели закрывают слой одинаково', async () => {
    
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);

    
    await user.click(screen.getByRole('button', { name: 'Открыть' }));
    await user.click(screen.getByRole('button', { name: 'Отмена' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    
    await user.click(screen.getByRole('button', { name: 'Открыть' }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);

    
    
    
    await user.click(screen.getByRole('button', { name: 'Открыть' }));
    const overlay = document.querySelector('.bg-overlay') as HTMLElement;
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(3);

    
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('клик внутри панели — не отказ', async () => {
    
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    await user.click(screen.getByRole('dialog', { name: 'Выбор фигуры' }));

    
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Выбор фигуры' })).toBeInTheDocument();
  });

  it('слой настройки не закрывается промахом по затемнению, но слушает Esc и крестик', async () => {
    
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} outsideClick="keep" />);
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    const overlay = document.querySelector('.bg-overlay') as HTMLElement;
    fireEvent.pointerDown(overlay);
    fireEvent.click(overlay);
    fireEvent.pointerDown(document.body);

    
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Выбор фигуры' })).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: 'Отмена' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    
    await user.click(screen.getByRole('button', { name: 'Открыть' }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('слой поверх окна считается от окна, а не от поверхности под ним', () => {
    
    render(
      <Dialog open onOpenChange={() => {}}>
        <DialogContent layer="viewport">
          <DialogTitle>Это в тарифе LITE</DialogTitle>
          <button type="button">Выбрать подписку</button>
        </DialogContent>
      </Dialog>,
    );

    
    
    const overlay = document.querySelector('div[aria-hidden="true"]') as HTMLElement;
    expect(overlay.className).toContain('fixed');
    expect(screen.getByRole('dialog').parentElement?.className).toContain('fixed');
    
    
    expect(overlay.className).toContain('pointer-events-auto');
  });

  it('закрытый слой уходит из разметки: его затемнение не перекрывает поверхность', () => {
    
    const { rerender } = render(
      <Dialog open onOpenChange={() => {}}>
        <DialogContent layer="viewport">
          <DialogTitle>Это в тарифе LITE</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(document.querySelector('div[aria-hidden="true"]')).not.toBeNull();

    
    rerender(
      <Dialog open={false} onOpenChange={() => {}}>
        <DialogContent layer="viewport">
          <DialogTitle>Это в тарифе LITE</DialogTitle>
        </DialogContent>
      </Dialog>,
    );

    
    
    expect(document.querySelector('div[aria-hidden="true"]')).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
