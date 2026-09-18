import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';



const CAT = STR.session.categoryLabels;
const START = STR.session.start;
const VOLUME = STR.session.volumeLabel;


async function openTraining(as: 'free' | 'lite') {
  await renderApp(ROUTES.trainingRoom, { as });
  await screen.findByText(STR.session.pickTitle);
  await screen.findByRole('button', { name: START });
}


function categoryGroup(): HTMLElement {
  return screen.getByRole('group', { name: STR.session.categoryLabel });
}


function pickChip(label: string): HTMLElement {
  return within(categoryGroup()).getByRole('button', { name: label });
}


function hasCategory(label: string): boolean {
  return within(categoryGroup()).queryByRole('button', { name: label }) !== null;
}


function volumeButton(value: number): HTMLElement {
  const group = screen.getByRole('group', { name: VOLUME });
  return within(group).getByRole('button', { name: String(value) });
}

describe('Сессия: выбор тренировки', () => {
  it('FREE выбирает только из своих категорий', async () => {
    
    await openTraining('free');

    
    expect(hasCategory(CAT.TACTICS)).toBe(true);
    expect(hasCategory(CAT.ENDGAME)).toBe(true);
    expect(hasCategory(CAT.CALCULATION)).toBe(false);
    expect(hasCategory(CAT.STRATEGY)).toBe(false);
    expect(hasCategory(CAT.DEFENSE)).toBe(false);
  });

  it('LITE видит все пять категорий', async () => {
    
    await openTraining('lite');

    
    for (const label of Object.values(CAT)) {
      expect(hasCategory(label)).toBe(true);
    }
  });

  it('старт недоступен без категории, объём по умолчанию — 10', async () => {
    
    const user = userEvent.setup();
    await openTraining('lite');

    
    expect(screen.getByRole('button', { name: START })).toBeDisabled();
    expect(volumeButton(10)).toHaveAttribute('aria-pressed', 'true');

    
    await user.click(pickChip(CAT.TACTICS));
    await user.click(volumeButton(5));

    
    expect(screen.getByRole('button', { name: START })).toBeEnabled();
    expect(volumeButton(5)).toHaveAttribute('aria-pressed', 'true');
    expect(volumeButton(10)).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(VOLUME)).toBeInTheDocument();
  });

  it('старт открывает первую позицию сессии со счётчиком', async () => {
    
    const user = userEvent.setup();
    await openTraining('lite');
    await user.click(pickChip(CAT.TACTICS));

    
    await user.click(screen.getByRole('button', { name: START }));

    
    expect(await screen.findByText('Ферзевый мат')).toBeInTheDocument();
    expect(screen.getByText(/^1 \/ \d+$/)).toBeInTheDocument();
    expect(screen.queryByText(STR.session.pickTitle)).not.toBeInTheDocument();
    
    expect(screen.getByRole('button', { name: STR.session.skip })).toBeInTheDocument();
  });
});
