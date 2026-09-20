import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar';




function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar title="Меню" closeLabel="Закрыть">
        <SidebarHeader>
          <SidebarTrigger label="Открыть меню" />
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

  it('кнопка в шапке меню раскрывает полосу и возвращает её обратно', async () => {
    
    const user = userEvent.setup();
    render(<Harness />);
    const menu = screen.getByRole('complementary');
    const trigger = screen.getByRole('button', { name: 'Открыть меню' });

    
    await user.click(trigger);
    expect(menu).toHaveAttribute('data-state', 'expanded');

    
    await user.click(trigger);
    expect(menu).toHaveAttribute('data-state', 'collapsed');
  });

  it('в свёрнутом меню пункт не теряет имени: имя берётся из подсказки', () => {
    
    render(<Harness />);

    
    expect(screen.getByRole('button', { name: 'Главная' })).toBeInTheDocument();
  });
});
