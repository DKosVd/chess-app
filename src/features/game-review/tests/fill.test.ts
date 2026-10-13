import { describe, expect, it } from 'vitest';
import { fill } from '@/features/game-review/utils/fill';



describe('Подстановка в шаблон', () => {
  it('заменяет все вхождения, а не первое', () => {
    expect(fill('{a} и {b}, снова {a}', { a: 'раз', b: 'два' })).toBe('раз и два, снова раз');
  });

  it('шаблон без подстановок возвращает как есть', () => {
    expect(fill('Мат — партия окончена.', {})).toBe('Мат — партия окончена.');
  });
});
