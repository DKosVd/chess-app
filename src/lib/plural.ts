


export interface PluralForms {
  one: string;
  few: string;
  many: string;
}


export function pluralForm(count: number, forms: PluralForms): string {
  const absolute = Math.abs(count);
  const last = absolute % 10;
  const lastTwo = absolute % 100;

  if (last === 1 && lastTwo !== 11) return forms.one;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return forms.few;
  return forms.many;
}
