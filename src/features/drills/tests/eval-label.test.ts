import { describe, expect, it } from 'vitest';
import { STR } from '@/ui/strings';
import type { EvalCategory, EvalCategoryId } from '@/features/drills/constants';
import { EVAL_CATEGORIES } from '@/features/drills/constants';
import {
  capitalizeFirst,
  evalCategoryDisplay,
  evalCategoryLabel,
  evalValueLabel,
} from '@/features/drills/utils/eval-label';



function category(id: EvalCategoryId): EvalCategory {
  const found = EVAL_CATEGORIES.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`Категория не найдена в шкале: ${id}`);
  return found;
}

describe('EVAL: подписи категории', () => {
  it('пишет категорию с заглавной буквы', () => {
    
    expect(capitalizeFirst('небольшой перевес')).toBe('Небольшой перевес');
    expect(capitalizeFirst('')).toBe('');
  });

  it('называет сторону, которая лучше, а не знак оценки', () => {
    
    const winning = category('winning');

    
    expect(evalCategoryLabel(winning, 'w')).toBe(
      `${STR.drills.evalPhrases.winning} ${STR.drills.sideWhite}`,
    );
    expect(evalCategoryLabel(winning, 'b')).toBe(
      `${STR.drills.evalPhrases.winning} ${STR.drills.sideBlack}`,
    );
  });

  it('переворачивает сторону для категорий соперника и не называет её при равенстве', () => {
    
    
    expect(evalCategoryLabel(category('losing'), 'w')).toBe(
      `${STR.drills.evalPhrases.winning} ${STR.drills.sideBlack}`,
    );
    expect(evalCategoryLabel(category('losing'), 'b')).toBe(
      `${STR.drills.evalPhrases.winning} ${STR.drills.sideWhite}`,
    );
    expect(evalCategoryLabel(category('equal'), 'b')).toBe(STR.drills.evalPhrases.equal);
  });
});

describe('EVAL: символ и диапазон', () => {
  it('за белых показывает категорию как есть', () => {
    
    expect(evalCategoryDisplay(category('winning'), 'w')).toEqual({
      symbol: category('winning').symbol,
      rangeLabel: category('winning').rangeLabel,
    });
  });

  it('за чёрных зеркалит категорию: символ и диапазон читаются глазами белых', () => {
    
    expect(evalCategoryDisplay(category('winning'), 'b')).toEqual({
      symbol: category('losing').symbol,
      rangeLabel: category('losing').rangeLabel,
    });
    expect(evalCategoryDisplay(category('slight'), 'b')).toEqual({
      symbol: category('slightOpp').symbol,
      rangeLabel: category('slightOpp').rangeLabel,
    });
    expect(evalCategoryDisplay(category('equal'), 'b')).toEqual({
      symbol: category('equal').symbol,
      rangeLabel: category('equal').rangeLabel,
    });
  });
});

describe('EVAL: число в итоге', () => {
  it('показывает оценку в кадре белых: за чёрных знак переворачивается', () => {
    
    expect(evalValueLabel(250, 'w')).toBe('+2.50');
    expect(evalValueLabel(250, 'b')).toBe('-2.50');
    expect(evalValueLabel(-120, 'b')).toBe('+1.20');
  });
});
