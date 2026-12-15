import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { formatRubles } from '@/lib/format-price';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { server } from '@/test/setup-tests';
import { STR } from '@/ui/strings';




const priceText = (price: number) => (formatRubles(price) ?? '').replaceAll('\u00A0', ' ');

describe('Тарифы: витрина подписок и цены с сервера', () => {
  it('FREE видит доступные подписки, их цены и кнопку «Купить»', async () => {
    
    await renderApp(ROUTES.billing, { as: 'free' });
    await screen.findByText(priceText(1299));
    const heading = screen.getByRole('heading', { name: STR.billing.plans.title });
    const section = heading.closest('section');
    if (!section) throw new Error('Секция подписок не найдена');
    const view = within(section);

    
    expect(view.getByText('LITE')).toBeInTheDocument();
    expect(view.getByText('PRO')).toBeInTheDocument();
    expect(view.getByText(priceText(1299))).toBeInTheDocument();
    expect(view.getByText(priceText(2399))).toBeInTheDocument();
    expect(view.getByRole('button', { name: 'Купить LITE' })).toBeInTheDocument();
    expect(view.getByRole('button', { name: 'Купить PRO' })).toBeInTheDocument();

    
    fireEvent.click(view.getByRole('button', { name: 'Купить LITE' }));
    expect(window.location.pathname).toBe(ROUTES.billing);
  });

  it('цены и состав планов берутся из ответа сервера, а не из констант клиента', async () => {
    
    server.use(
      http.get('/api/v1/billing/plans', () =>
        HttpResponse.json({ items: [{ tier: 'LITE', title: 'LITE', price: 2500 }] }),
      ),
    );

    
    await renderApp(ROUTES.billing, { as: 'free' });
    await screen.findByText(priceText(2500));
    const heading = screen.getByRole('heading', { name: STR.billing.plans.title });
    const section = heading.closest('section');
    if (!section) throw new Error('Секция подписок не найдена');
    const view = within(section);

    
    expect(view.getByText(priceText(2500))).toBeInTheDocument();
    expect(view.queryByText(priceText(1299))).not.toBeInTheDocument();
    expect(view.queryByText(priceText(2399))).not.toBeInTheDocument();
    expect(view.queryByRole('button', { name: /Купить PRO/ })).not.toBeInTheDocument();
  });

  it('PRO видит «PRO активен» и не получает предложений купить подписку', async () => {
    
    await renderApp(ROUTES.billing, { as: 'pro' });
    await screen.findByText(STR.billing.currentPlan);

    
    await waitFor(() => {
      expect(screen.queryByText(STR.billing.plans.loading)).not.toBeInTheDocument();
    });
    expect(
      screen.queryByRole('heading', { name: STR.billing.plans.title }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Купить/ })).not.toBeInTheDocument();
  });

  it('если ручки на бэке нет (ошибка запроса) — показывается временный хардкод без экрана ошибки', async () => {
    
    server.use(http.get('/api/v1/billing/plans', () => HttpResponse.json({}, { status: 500 })));

    
    await renderApp(ROUTES.billing, { as: 'free' });

    
    await screen.findByText(priceText(1299));
    expect(screen.getByText(priceText(2399))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Купить LITE' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Купить PRO' })).toBeInTheDocument();
    expect(screen.queryByText(STR.billing.plans.error)).not.toBeInTheDocument();
  });

  it('у PRO фолбэк тоже пустой: предложений купить подписку нет даже без ручки', async () => {
    
    server.use(http.get('/api/v1/billing/plans', () => HttpResponse.json({}, { status: 500 })));

    
    await renderApp(ROUTES.billing, { as: 'pro' });
    await screen.findByText(STR.billing.currentPlan);

    
    await waitFor(() => {
      expect(screen.queryByText(STR.billing.plans.loading)).not.toBeInTheDocument();
    });
    expect(
      screen.queryByRole('heading', { name: STR.billing.plans.title }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Купить/ })).not.toBeInTheDocument();
  });
});
