import { describe, expect, it } from 'vitest';
import {
  NEUTRAL_TONE_CLASS,
  QUIET_TONE_CLASS,
  TONE,
  VERDICT_REGION_CLASS,
  VERDICT_TONE_CLASS,
} from './tone';




const has = (classes: string, value: string) => classes.split(' ').includes(value);

describe('Тоны', () => {
  it('тихая форма берёт тройку роли: подложку, текст и край', () => {
    
    expect(has(VERDICT_TONE_CLASS.success, 'bg-good-soft')).toBe(true);
    expect(has(VERDICT_TONE_CLASS.success, 'text-good-text')).toBe(true);
    expect(has(VERDICT_TONE_CLASS.success, 'border-good-edge')).toBe(true);
    expect(has(VERDICT_TONE_CLASS.danger, 'bg-miss-soft')).toBe(true);
  });

  it('сильная форма — заливка роли и чернила на ней, без подложки', () => {
    
    expect(has(VERDICT_REGION_CLASS.success, 'bg-good')).toBe(true);
    expect(has(VERDICT_REGION_CLASS.success, 'text-on-good')).toBe(true);
    expect(has(VERDICT_REGION_CLASS.success, 'bg-good-soft')).toBe(false);

    expect(has(VERDICT_REGION_CLASS.danger, 'bg-miss')).toBe(true);
    expect(has(VERDICT_REGION_CLASS.danger, 'text-on-miss')).toBe(true);
    expect(has(VERDICT_REGION_CLASS.danger, 'bg-miss-soft')).toBe(false);
  });

  it('у подсказки сильной формы нет: это не победа и не промах', () => {
    
    const regions = Object.keys(VERDICT_REGION_CLASS);

    
    expect(regions).toEqual(['success', 'danger']);
    expect(regions).not.toContain('warning');
  });

  it('все тона продукта — роли палитры, без литералов', () => {
    
    for (const [name, classes] of Object.entries(TONE)) {
      expect(classes, name).not.toMatch(/#[0-9a-f]{3,8}/i);
      expect(classes, name).not.toMatch(/\b(green|red|amber|blue|slate|zinc)-\d{2,3}\b/);
    }
    expect(TONE.premium).toContain('text-gold-text');
    expect(NEUTRAL_TONE_CLASS).toContain('bg-surface-3');
    expect(QUIET_TONE_CLASS).toContain('bg-surface-2');
  });
});
