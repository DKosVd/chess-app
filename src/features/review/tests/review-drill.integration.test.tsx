import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { reviewDrillHref } from '@/features/review/constants';
import { DEMO_DRILLS } from '@/mocks/data/drills';
import { renderApp } from '@/test/render-app';
import { watchRequests } from '@/test/requests';
import { reviewTaskCards } from '@/test/review';
import { STR } from '@/ui/strings';




const INTUITION_CARD = DEMO_DRILLS.find((item) => item.kind === 'INTUITION');
if (!INTUITION_CARD) throw new Error('В сидах нет карточки «Интуиции»');


function solveCard() {
  fireEvent.click(square('a1'));
  fireEvent.click(square('a8'));
}

function square(name: string): Element {
  const element = document.querySelector(`[data-square="${name}"]`);
  if (!element) throw new Error(`Клетка ${name} не найдена на доске`);
  return element;
}


async function waitForCard() {
  await screen.findByRole('button', { name: STR.session.skip });
}

describe('Ревью: повтор карточки дрилла', () => {
  it('открывает карточку в её виде: плеер вида и заголовок повтора', async () => {
    
    await renderApp(reviewDrillHref(INTUITION_CARD.id));

    
    await waitForCard();
    expect(screen.getByText(STR.review.repeatDrillLead)).toBeInTheDocument();
    
    expect(screen.getByRole('button', { name: STR.review.toList })).toBeInTheDocument();
    
    expect(screen.getByText(STR.drills.gameWhite)).toBeInTheDocument();
  });

  it('ответ уходит попыткой карточки, а не в лестницу повторения', async () => {
    
    const attempts = watchRequests([`/drills/${INTUITION_CARD.id}/attempts`]);
    await renderApp(reviewDrillHref(INTUITION_CARD.id));
    await waitForCard();

    
    solveCard();

    
    expect(await screen.findByRole('alert')).toHaveTextContent(STR.drills.correct);
    await waitFor(() => expect(attempts.seen).toEqual([`/drills/${INTUITION_CARD.id}/attempts`]));
    attempts.stop();
  });

  it('«Пропустить» — тоже попытка карточки (seen без истории ревью)', async () => {
    
    const user = userEvent.setup();
    const attempts = watchRequests([`/drills/${INTUITION_CARD.id}/attempts`]);
    await renderApp(reviewDrillHref(INTUITION_CARD.id));
    await waitForCard();

    
    await user.click(screen.getByRole('button', { name: STR.session.skip }));

    
    expect(await screen.findByText(STR.drills.skippedCard)).toBeInTheDocument();
    await waitFor(() => expect(attempts.seen).toEqual([`/drills/${INTUITION_CARD.id}/attempts`]));
    attempts.stop();
  });

  it('«Дальше» возвращает в журнал пересмотра', async () => {
    
    const user = userEvent.setup();
    await renderApp(reviewDrillHref(INTUITION_CARD.id));
    await waitForCard();
    solveCard();
    await screen.findByRole('alert');

    
    await user.click(await screen.findByRole('button', { name: STR.drills.next }));

    
    await waitFor(() => expect(reviewTaskCards().length).toBeGreaterThan(0));
  });
});
