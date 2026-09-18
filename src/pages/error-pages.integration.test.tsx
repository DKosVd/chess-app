import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Страницы ошибок', () => {
  it('404: неизвестный адрес показывает иллюстрацию, объяснение и выходы', async () => {
    
    await renderApp('/no-such-page');

    
    expect(await screen.findByText(STR.notFound.title)).toBeInTheDocument();
    expect(screen.getByText(STR.notFound.text)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: STR.notFound.artAlt })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.common.backHome })).toHaveAttribute(
      'href',
      ROUTES.home,
    );
    expect(screen.getByRole('link', { name: STR.common.toTraining })).toHaveAttribute(
      'href',
      ROUTES.trainingRoom,
    );
  });

  it('403: страница живёт по своему адресу и доступна гостю', async () => {
    
    await renderApp(ROUTES.forbidden, { as: null });

    
    expect(await screen.findByText(STR.forbidden.title)).toBeInTheDocument();
    expect(screen.getByText(STR.forbidden.text)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: STR.forbidden.artAlt })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: STR.common.backHome })).toBeInTheDocument();
  });

  it('404: сцена анимирована на вложенных группах, а не на самой картинке', async () => {
    
    await renderApp('/no-such-page');
    const art = await screen.findByRole('img', { name: STR.notFound.artAlt });

    
    
    expect(art.querySelectorAll('[class*="error-art-"]').length).toBeGreaterThan(0);
    expect(art.getAttribute('class') ?? '').not.toContain('error-art-');
  });

  it('403: сцена анимирована на вложенных группах, а не на самой картинке', async () => {
    
    await renderApp(ROUTES.forbidden, { as: null });
    const art = await screen.findByRole('img', { name: STR.forbidden.artAlt });

    
    expect(art.querySelectorAll('[class*="error-art-"]').length).toBeGreaterThan(0);
    expect(art.getAttribute('class') ?? '').not.toContain('error-art-');
  });
});
