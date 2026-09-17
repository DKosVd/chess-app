import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { THEME_STORAGE_KEY } from '@/features/theme/constants';
import { THEME_ATTR } from '@/features/theme/theme-mode';
import { ThemeSwitch } from '@/features/theme/theme-switch';
import { useTheme } from '@/features/theme/use-theme';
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

  it('выбор «негатив» доходит до документа и сохраняется', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: STR.theme.short.negative }));

    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('negative');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('negative');
    expect(screen.getByRole('button', { name: STR.theme.short.negative })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('выбор «бумага» снимает негатив, даже если система его просит', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: STR.theme.short.paper }));

    expect(document.documentElement.getAttribute(THEME_ATTR)).toBe('paper');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('paper');
  });
});
