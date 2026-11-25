import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { Sidebar, SidebarHeader, SidebarMenuButton, SidebarProvider } from './sidebar';




function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar title="Меню" sheetTitle="Меню" closeLabel="Закрыть">
        <SidebarHeader>
          <span>Strong Moves</span>
        </SidebarHeader>
        <SidebarMenuButton tooltip="Главная">Главная</SidebarMenuButton>
      </Sidebar>
    </SidebarProvider>
  );
}

describe('Меню: открытие по клику', () => {
  it('наведение курсора не раскрывает полосу', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);
    const menu = screen.getByRole('complementary');
    expect(menu).toHaveAttribute('data-state', 'collapsed');

    
    await user.hover(menu);
    await user.unhover(menu);

    
    expect(menu).toHaveAttribute('data-state', 'collapsed');
  });

  it('выбор решения — только сочетание клавиш: шапка без кнопки', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);
    const menu = screen.getByRole('complementary');
    expect(menu).toHaveAttribute('data-state', 'collapsed');
    
    expect(document.querySelector('[data-sidebar-header] button')).toBeNull();

    
    await user.keyboard('{Control>}b{/Control}');
    expect(menu).toHaveAttribute('data-state', 'expanded');

    
    await user.keyboard('{Control>}b{/Control}');
    expect(menu).toHaveAttribute('data-state', 'collapsed');
  });

  it('в свёрнутом меню пункт не теряет имени: имя берётся из подсказки', () => {
    
    render(<Harness />);

    
    expect(screen.getByRole('button', { name: 'Главная' })).toBeInTheDocument();
  });
});


describe('Меню: шторка снизу на узком экране', () => {
  
  function useNarrowScreen(): void {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }));
  }

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('вместо колонки слева открывается шторка у низа окна', async () => {
    
    useNarrowScreen();
    const user = userEvent.setup();
    render(<Harness />);

    
    
    expect(screen.queryByRole('complementary')).toBeNull();

    
    await user.keyboard('{Control>}b{/Control}');

    
    const sheet = await screen.findByRole('dialog');
    expect(sheet).toHaveClass('bottom-0');
    expect(sheet).toHaveClass('inset-x-0');
    expect(screen.getByRole('heading', { level: 2, name: 'Меню' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Главная' })).toBeInTheDocument();
  });

  it('крестик закрывает шторку', async () => {
    
    useNarrowScreen();
    const user = userEvent.setup();
    render(<Harness />);
    await user.keyboard('{Control>}b{/Control}');
    await screen.findByRole('dialog');

    
    await user.click(screen.getByRole('button', { name: 'Закрыть' }));

    
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
