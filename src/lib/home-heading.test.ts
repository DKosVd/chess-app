import { describe, expect, it } from 'vitest';
import { homeHeading } from '@/lib/home-heading';
import { STR } from '@/ui/strings';


describe('Заголовок главной', () => {
  it('с именем — обращение к человеку', () => {
    expect(homeHeading('Данил')).toBe('Данил, твоя доска ждёт хода');
  });

  it('без имени — прежний заголовок', () => {
    expect(homeHeading(undefined)).toBe(STR.home.title);
    expect(homeHeading(null)).toBe(STR.home.title);
    expect(homeHeading('   ')).toBe(STR.home.title);
  });

  it('пробелы вокруг имени не печатаются', () => {
    expect(homeHeading('  Данил  ')).toBe('Данил, твоя доска ждёт хода');
  });
});
