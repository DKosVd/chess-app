import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { REVIEW_HIDDEN_KINDS, REVIEW_KIND_OPTIONS } from '@/features/review/constants';
import { renderApp } from '@/test/render-app';
import { STR } from '@/ui/strings';


describe('Ревью: выбор вида записи', () => {
  it('не предлагает челлендж, тренинг-рум и ход мастера', async () => {
    await renderApp('/review');

    const select = await screen.findByRole('combobox', { name: STR.review.kindLabel });
    const labels = within(select)
      .getAllByRole('option')
      .map((option) => option.textContent);

    expect(labels[0]).toBe(STR.review.kindAll);
    expect(labels).not.toContain(STR.review.kinds.CHALLENGE);
    expect(labels).not.toContain(STR.review.kinds.TRAINING_ROOM);
    expect(labels).not.toContain(STR.review.kinds.GUESS);
  });

  it('остальные виды сохраняют порядок контракта', () => {
    expect(REVIEW_KIND_OPTIONS).toEqual(['EVAL', 'QUIET', 'INTUITION', 'DAILY', 'REVIEW']);
    expect(REVIEW_KIND_OPTIONS.some((kind) => REVIEW_HIDDEN_KINDS.includes(kind))).toBe(false);
  });
});
