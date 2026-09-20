import { describe, expect, it } from 'vitest';
import { pluralForm, type PluralForms } from './plural';


const FORMS: PluralForms = { one: 'позиция', few: 'позиции', many: 'позиций' };

describe('Форма слова по числу', () => {
  it('единица — в том числе на хвосте десятков', () => {
    expect(pluralForm(1, FORMS)).toBe(FORMS.one);
    expect(pluralForm(21, FORMS)).toBe(FORMS.one);
    expect(pluralForm(101, FORMS)).toBe(FORMS.one);
  });

  it('два-четыре — с хвостом, но не в полосе 11–14', () => {
    expect(pluralForm(2, FORMS)).toBe(FORMS.few);
    expect(pluralForm(4, FORMS)).toBe(FORMS.few);
    expect(pluralForm(23, FORMS)).toBe(FORMS.few);
    expect(pluralForm(102, FORMS)).toBe(FORMS.few);
  });

  it('ноль и пять-двадцать — «позиций»', () => {
    expect(pluralForm(0, FORMS)).toBe(FORMS.many);
    expect(pluralForm(5, FORMS)).toBe(FORMS.many);
    expect(pluralForm(20, FORMS)).toBe(FORMS.many);
  });

  it('полоса 11–14 перебивает последнюю цифру', () => {
    expect(pluralForm(11, FORMS)).toBe(FORMS.many);
    expect(pluralForm(12, FORMS)).toBe(FORMS.many);
    expect(pluralForm(14, FORMS)).toBe(FORMS.many);
    expect(pluralForm(111, FORMS)).toBe(FORMS.many);
    expect(pluralForm(112, FORMS)).toBe(FORMS.many);
  });

  it('знак числа форму не меняет', () => {
    expect(pluralForm(-1, FORMS)).toBe(FORMS.one);
    expect(pluralForm(-3, FORMS)).toBe(FORMS.few);
    expect(pluralForm(-12, FORMS)).toBe(FORMS.many);
  });
});
