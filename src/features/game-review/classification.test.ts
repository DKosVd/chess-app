import { describe, expect, it } from 'vitest';
import type { EngineScore } from '@/features/engine/uci';
import { classifyMove, type ClassifyInput } from './classification';



const cp = (value: number): EngineScore => ({ kind: 'cp', value });
const mate = (value: number): EngineScore => ({ kind: 'mate', value });


function verdict(
  scoreBefore: EngineScore | null,
  scoreAfter: EngineScore | null,
  extra: Partial<Pick<ClassifyInput, 'isSacrifice' | 'isBestMove'>> = {},
) {
  return classifyMove({
    scoreBefore,
    scoreAfter,
    isSacrifice: extra.isSacrifice ?? false,
    isBestMove: extra.isBestMove ?? false,
  });
}

describe('Классификация: базовая лестница', () => {
  
  
  it.each([
    [0, 'best'],
    [1, 'excellent'],
    [35, 'good'],
    [40, 'inaccuracy'],
    [120, 'mistake'],
    [300, 'blunder'],
  ])('потеря %i cp — метка %s', (lossCp, label) => {
    expect(verdict(cp(0), cp(lossCp))?.label).toBe(label);
  });

  it('улучшение оценки — лучший ход, а не отрицательная потеря', () => {
    
    const result = verdict(cp(0), cp(-50));

    
    expect(result?.label).toBe('best');
    expect(result?.lossCp).toBe(0);
  });

  it('без одной из оценок судить нельзя', () => {
    expect(verdict(null, cp(0))).toBeNull();
    expect(verdict(cp(0), null)).toBeNull();
  });

  it('сыгранный лучший ход не считается потерей', () => {
    
    const result = verdict(cp(0), cp(200), { isBestMove: true });

    
    expect(result?.label).toBe('best');
  });
});

describe('Классификация: надстройки над лестницей', () => {
  it('жертва с выигрышем двух пешек — блестящий ход', () => {
    
    const result = verdict(cp(100), cp(-300), { isSacrifice: true });

    
    expect(result?.label).toBe('brilliant');
  });

  it('жертва без выигрыша двух пешек — сильный ход', () => {
    
    const result = verdict(cp(50), cp(-100), { isSacrifice: true });

    
    expect(result?.label).toBe('great');
  });

  it('блестящий ход не ставится в выигранной позиции', () => {
    
    const result = verdict(cp(400), cp(-600), { isSacrifice: true });

    
    expect(result?.label).toBe('best');
  });

  it('переломный ход без жертвы — сильный ход', () => {
    
    const result = verdict(cp(50), cp(-200));

    
    expect(result?.label).toBe('great');
  });

  it('упущенный мат — упущение, а не грубая ошибка', () => {
    
    const result = verdict(mate(3), cp(0));

    
    expect(result?.label).toBe('miss');
  });

  it('упущенный выигрыш — упущение', () => {
    
    const result = verdict(cp(400), cp(-100));

    
    expect(result?.label).toBe('miss');
  });

  it('если мат теперь у соперника, упущения нет — это грубая ошибка', () => {
    
    const result = verdict(cp(400), mate(2));

    
    expect(result?.label).toBe('blunder');
    expect(result?.lossCp).toBeGreaterThan(150);
  });

  it('малая потеря выигрыша — не упущение', () => {
    
    const result = verdict(cp(400), cp(-300));

    
    expect(result?.label).toBe('mistake');
  });
});
