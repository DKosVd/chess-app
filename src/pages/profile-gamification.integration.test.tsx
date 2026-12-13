import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Профиль: геймификация', () => {
  it('показывает уровень, опыт, камушки и достижения', async () => {
    const { container } = await renderApp(ROUTES.profile, { as: 'lite' });

    expect(await screen.findByRole('heading', { name: 'Уровень 10' })).toBeInTheDocument();
    const columns = container.querySelector('[data-profile-columns]');
    expect(columns?.className).toContain('lg:grid-cols-2');
    expect(columns?.children).toHaveLength(2);
    expect(container.querySelector('.max-w-6xl')).not.toBeNull();

    expect(screen.getByText('101 XP · до уровня 11 — 65 XP')).toBeInTheDocument();
    expect(screen.getByLabelText(`120 ${STR.gamification.profile.pebbles}`)).toBeInTheDocument();
    expect(screen.getByText(STR.gamification.profile.xpTotal)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: STR.gamification.profile.achievements }),
    ).toBeInTheDocument();
    expect(await screen.findByText('2 из 6')).toBeInTheDocument();
  });

  it('ведёт в магазин из профиля', async () => {
    await renderApp(ROUTES.profile, { as: 'lite' });
    expect(
      await screen.findByRole('link', { name: STR.gamification.profile.shop }),
    ).toHaveAttribute('href', ROUTES.shop);
  });
});
