import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScrollToTopButton } from '@/features/shell/components/scroll-to-top-button';
import { STR } from '@/ui/strings';

function setScrollY(value: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value });
}

describe('Кнопка «Наверх»', () => {
  beforeEach(() => {
    setScrollY(0);
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('появляется после глубокого скролла и возвращает страницу наверх', () => {
    render(<ScrollToTopButton />);
    expect(screen.queryByRole('button', { name: STR.common.scrollToTop })).toBeNull();

    setScrollY(800);
    fireEvent.scroll(window);
    const button = screen.getByRole('button', { name: STR.common.scrollToTop });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('наверху страницы не занимает место', () => {
    setScrollY(100);
    render(<ScrollToTopButton />);
    expect(screen.queryByRole('button', { name: STR.common.scrollToTop })).toBeNull();
  });
});
