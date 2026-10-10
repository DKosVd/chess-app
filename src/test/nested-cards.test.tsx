import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { nestedCards } from './nested-cards';


describe('Детектор вложенных карточек', () => {
  it('находит панель в панели', () => {
    
    render(
      <div className="rounded-lg border border-border bg-surface shadow-[var(--shadow-1)]">
        <div className="rounded-md border border-border bg-surface p-3">вложенная</div>
      </div>,
    );

    
    expect(nestedCards()).toHaveLength(1);
  });

  it('не считает панелью вложенный блок слоя surface-2 без рамки', () => {
    
    render(
      <div className="rounded-lg border border-border bg-surface shadow-[var(--shadow-1)]">
        <div className="rounded-md bg-surface-2 p-3">вложенный блок</div>
      </div>,
    );

    
    expect(nestedCards()).toEqual([]);
  });

  it('не считает панелями цель управления: кнопка и чип — не карточки', () => {
    
    render(
      <div className="rounded-lg border border-border bg-surface shadow-[var(--shadow-1)]">
        <button type="button" className="rounded-md border border-transparent bg-surface px-3">
          Кнопка
        </button>
        <span className="rounded-full border border-border bg-surface-2 px-2">Чип</span>
      </div>,
    );

    
    expect(nestedCards()).toEqual([]);
  });
});
