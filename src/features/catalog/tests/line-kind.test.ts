import { describe, expect, it } from 'vitest';
import { lineKindOf } from '@/features/catalog/utils/line-kind';


describe('Тип линии: нормализация контракта', () => {
  it('значения контракта читаются как есть', () => {
    expect(lineKindOf({ type: 'theoretic' })).toBe('theoretic');
    expect(lineKindOf({ type: 'exercise' })).toBe('exercise');
    expect(lineKindOf({ type: 'repeat' })).toBe('repeat');
  });

  it('регистр не важен: сервер может прислать Exercise', () => {
    expect(lineKindOf({ type: 'Exercise' } as never)).toBe('exercise');
  });

  it('старый флаг `theoretical` — та же теория', () => {
    
    const legacy = { theoretical: true } as { theoretical: boolean };

    
    expect(lineKindOf(legacy)).toBe('theoretic');
  });

  it('пустой или неизвестный тип — повторение: линию спрашивают как раньше', () => {
    expect(lineKindOf({})).toBe('repeat');
    expect(lineKindOf({ type: null })).toBe('repeat');
    
    
    expect(lineKindOf({ type: 'unknown' } as never)).toBe('repeat');
  });
});
