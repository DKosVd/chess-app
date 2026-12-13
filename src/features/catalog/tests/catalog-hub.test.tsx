import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CatalogHub } from '@/features/catalog/components/catalog-hub';
import { STR } from '@/ui/strings';


describe('Каталог: строки разделов', () => {
  it('называет три раздела и отдаёт выбранный', async () => {
    
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<CatalogHub active="courses" onSelect={onSelect} />);

    
    expect(
      screen.getByRole('button', { name: new RegExp(STR.catalog.coursesTitle) }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: new RegExp(STR.catalog.ideasTitle) })).toBeVisible();
    expect(
      screen.getByRole('button', { name: new RegExp(STR.catalog.masterGamesTitle) }),
    ).toBeVisible();

    
    await user.click(screen.getByRole('button', { name: new RegExp(STR.catalog.ideasTitle) }));

    
    expect(onSelect).toHaveBeenCalledWith('ideas');
  });

  it('помечает активный раздел, а не только красит его', () => {
    
    render(<CatalogHub active="games" onSelect={() => {}} />);

    
    expect(
      screen.getByRole('button', { name: new RegExp(STR.catalog.masterGamesTitle) }),
    ).toHaveAttribute('aria-current', 'true');
    expect(
      screen.getByRole('button', { name: new RegExp(STR.catalog.coursesTitle) }),
    ).not.toHaveAttribute('aria-current');
  });

  it('на экране-хабе не помечает ни одну строку', () => {
    
    render(<CatalogHub onSelect={() => {}} />);

    
    for (const button of screen.getAllByRole('button')) {
      expect(button).not.toHaveAttribute('aria-current');
    }
  });
});
