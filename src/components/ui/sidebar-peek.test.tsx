import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import {
  PEEK_CLOSE_MS,
  PEEK_OPEN_MS,
  Sidebar,
  SidebarMenuButton,
  SidebarProvider,
  canPeekSidebar,
} from './sidebar';




function stubMatchMedia({ finePointer, mobile }: { finePointer: boolean; mobile: boolean }): void {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('pointer: fine')
      ? finePointer
      : query.includes('max-width')
        ? mobile
        : false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

const ORIGINAL_MATCH_MEDIA = window.matchMedia;

afterEach(() => {
  window.matchMedia = ORIGINAL_MATCH_MEDIA;
});


function Harness({ open }: { open: boolean }) {
  return (
    <SidebarProvider open={open} onOpenChange={() => undefined}>
      <Sidebar title="Меню" closeLabel="Закрыть">
        <SidebarMenuButton tooltip="Главная">Главная</SidebarMenuButton>
      </Sidebar>
    </SidebarProvider>
  );
}

describe('Выглядывание меню: правило', () => {
  it('выглядывает только свёрнутое меню, только не на узком экране и только под мышью', () => {
    expect(canPeekSidebar({ open: false, isMobile: false, finePointer: true })).toBe(true);
    expect(canPeekSidebar({ open: true, isMobile: false, finePointer: true })).toBe(false);
    expect(canPeekSidebar({ open: false, isMobile: true, finePointer: true })).toBe(false);
    expect(canPeekSidebar({ open: false, isMobile: false, finePointer: false })).toBe(false);
  });

  it('пауза открытия короче паузы возврата: случайный проход мыши не мигает меню', () => {
    expect(PEEK_OPEN_MS).toBeLessThan(PEEK_CLOSE_MS);
  });
});

describe('Выглядывание меню: поведение', () => {
  it('курсор на полосе раскрывает меню, а уход — возвращает полосу', async () => {
    
    const user = userEvent.setup();
    stubMatchMedia({ finePointer: true, mobile: false });
    render(<Harness open={false} />);
    const menu = screen.getByRole('complementary');
    expect(menu).toHaveAttribute('data-state', 'collapsed');

    
    await user.hover(menu);

    
    await waitFor(() => expect(menu).toHaveAttribute('data-peek'));
    expect(menu).toHaveAttribute('data-state', 'expanded');

    
    await user.unhover(menu);
    await waitFor(() => expect(menu).not.toHaveAttribute('data-peek'));
    expect(menu).toHaveAttribute('data-state', 'collapsed');
  });

  it('на узком экране выглядывания нет: там меню выезжает панелью по кнопке', async () => {
    
    const user = userEvent.setup();
    stubMatchMedia({ finePointer: true, mobile: true });
    render(<Harness open={false} />);

    
    await user.hover(document.body);

    
    expect(document.querySelector('[data-peek]')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
