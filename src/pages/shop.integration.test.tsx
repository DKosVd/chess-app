import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Магазин', () => {
  it('показывает категории, товары и баланс камушков', async () => {
    await renderApp(ROUTES.shop, { as: 'lite' });

    expect(
      await screen.findByRole('heading', { name: STR.gamification.shop.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: STR.gamification.shop.category.pieces }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByRole('heading', { name: 'Янтарные фигуры' })).toBeInTheDocument();
    expect(screen.getByLabelText(`120 ${STR.gamification.profile.pebbles}`)).toBeInTheDocument();
  });

  it('покупка списывает камушки и переводит товар в «Куплено»', async () => {
    await renderApp(ROUTES.shop, { as: 'lite' });
    const card = (await screen.findByRole('heading', { name: 'Янтарные фигуры' })).closest(
      '[data-shop-item]',
    );
    expect(card).not.toBeNull();

    fireEvent.click(
      within(card as HTMLElement).getByRole('button', { name: STR.gamification.shop.buy }),
    );

    expect(
      await within(card as HTMLElement).findByText(STR.gamification.shop.owned),
    ).toBeInTheDocument();
    expect(
      await screen.findByLabelText(`40 ${STR.gamification.profile.pebbles}`),
    ).toBeInTheDocument();
  });

  it('при нехватке камушков кнопка недоступна и называет сумму', async () => {
    await renderApp(ROUTES.shop, { as: 'free' });
    const card = (await screen.findByRole('heading', { name: 'Янтарные фигуры' })).closest(
      '[data-shop-item]',
    );
    expect(card).not.toBeNull();

    expect(
      within(card as HTMLElement).getByRole('button', { name: 'Не хватает 40' }),
    ).toBeDisabled();
  });

  it('покупка курса спрашивает подтверждение и открывает его навсегда', async () => {
    await renderApp(ROUTES.shop, { as: 'pro' });
    fireEvent.click(
      await screen.findByRole('button', { name: STR.gamification.shop.category.courses }),
    );
    const card = (await screen.findByRole('heading', { name: 'Основы дебютов' })).closest(
      '[data-shop-item]',
    );
    expect(card).not.toBeNull();
    fireEvent.click(
      within(card as HTMLElement).getByRole('button', { name: STR.gamification.shop.buy }),
    );

    expect(
      await screen.findByRole('heading', { name: STR.gamification.shop.confirmCourse }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: STR.gamification.shop.confirm }));

    expect(
      await within(card as HTMLElement).findByText(STR.gamification.shop.owned),
    ).toBeInTheDocument();
    expect(
      await screen.findByLabelText(`30 ${STR.gamification.profile.pebbles}`),
    ).toBeInTheDocument();
  });
});
