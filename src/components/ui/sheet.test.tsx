import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './sheet';




function Harness({ side = 'bottom' as const }: { side?: 'top' | 'bottom' | 'left' | 'right' }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <button type="button" onClick={() => setOpen(true)}>
        Открыть
      </button>
      <SheetContent side={side} closeLabel="Закрыть меню">
        <SheetHeader>
          <SheetTitle>Меню</SheetTitle>
        </SheetHeader>
        <p>Разделы</p>
      </SheetContent>
    </Sheet>
  );
}

describe('Шторка: сторона и закрытие', () => {
  it('сторона «снизу» растягивает слой по ширине окна', async () => {
    
    const user = userEvent.setup();
    render(<Harness side="bottom" />);
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    const sheet = await screen.findByRole('dialog');
    expect(sheet).toHaveClass('bottom-0');
    expect(sheet).toHaveClass('inset-x-0');
  });

  it('сторона «справа» ставит слой колонкой во всю высоту', async () => {
    
    const user = userEvent.setup();
    render(<Harness side="right" />);
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    const sheet = await screen.findByRole('dialog');
    expect(sheet).toHaveClass('right-0');
    expect(sheet).toHaveClass('inset-y-0');
  });

  it('заголовок становится именем слоя, содержимое приходит детьми', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);

    
    await user.click(screen.getByRole('button', { name: 'Открыть' }));

    
    expect(await screen.findByRole('dialog', { name: 'Меню' })).toBeInTheDocument();
    expect(screen.getByText('Разделы')).toBeInTheDocument();
  });

  it('крестик подписан словами и закрывает слой', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Открыть' }));
    await screen.findByRole('dialog');

    
    await user.click(screen.getByRole('button', { name: 'Закрыть меню' }));

    
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
