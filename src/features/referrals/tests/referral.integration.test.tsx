import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';

describe('Рефералы', () => {
  it('в профиле показывает личную ссылку и счётчики', async () => {
    await renderApp(ROUTES.profile);

    expect(await screen.findByText(STR.referrals.title)).toBeInTheDocument();
    expect(await screen.findByText(/\/register\?ref=PLAY-/)).toBeInTheDocument();
    expect(await screen.findByText(new RegExp(STR.referrals.registered))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(STR.referrals.qualified))).toBeInTheDocument();
  });
});
