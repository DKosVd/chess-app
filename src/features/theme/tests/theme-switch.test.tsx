import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY } from '@/features/theme/constants';
import { THEME_ATTR } from '@/features/theme/utils/theme-mode';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { useTheme } from '@/features/theme/hooks/use-theme';
import { STR } from '@/ui/strings';


function Harness() {
  useTheme();
  return <ThemeSwitch />;
}

describe('переключатель темы', () => {
  it('три положения, по умолчанию выбрана «как в системе»', () => {
    render(<Harness />);

    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: STR.theme.short.system })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('выбор «светлая» доходит до документа и сохраняется', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: STR.theme.short.light }));

    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(screen.getByRole('button', { name: STR.theme.short.light })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('выбор «тёмная» снимает светлую, даже если система просит светлую', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: STR.theme.short.dark }));

    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
