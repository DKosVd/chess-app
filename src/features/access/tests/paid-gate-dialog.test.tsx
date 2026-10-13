import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { canAccess } from '@/features/access/utils/access';
import { PLAN_COMPARISON } from '@/features/billing/utils/plan-comparison';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';
import { PaidGateDialog } from '@/features/access/components/paid-gate-dialog';
import { usePaidGateStore } from '@/features/access/hooks/paid-gate-store';


function openGate(feature: 'challenge' | 'review' | 'plan') {
  render(<PaidGateDialog />);
  usePaidGateStore.getState().ask(feature);
}

describe('Слой «это в тарифе LITE»', () => {
  afterEach(() => {
    usePaidGateStore.setState({ feature: null });
  });

  it('объясняет подписку строками карты прав и ведёт к тарифам', async () => {
    
    openGate('challenge');

    
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();

    
    for (const row of PLAN_COMPARISON) {
      const promised = canAccess('LITE', row.feature) && !canAccess('FREE', row.feature);
      expect(screen.queryByText(row.label) !== null).toBe(promised);
    }

    
    expect(screen.getByRole('link', { name: STR.access.plansCta })).toHaveAttribute(
      'href',
      ROUTES.billing,
    );
  });

  it('закрывается отказом и Escape, уходя из разметки целиком', async () => {
    
    const user = userEvent.setup();
    openGate('review');
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();

    
    await user.click(screen.getByRole('button', { name: STR.access.paidGateClose }));

    
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
    expect(document.querySelector('div[aria-hidden="true"]')).toBeNull();

    
    usePaidGateStore.getState().ask('review');
    expect(await screen.findByText(STR.access.paidGateTitle)).toBeInTheDocument();
    await user.keyboard('{Escape}');

    
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
  });

  it('ничего не рисует, пока его не попросили', () => {
    
    render(<PaidGateDialog />);

    
    expect(screen.queryByText(STR.access.paidGateTitle)).not.toBeInTheDocument();
    expect(document.querySelector('div[aria-hidden="true"]')).toBeNull();
  });
});
