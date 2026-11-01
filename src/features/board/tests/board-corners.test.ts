import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';


const CSS = readFileSync(
  fileURLToPath(new URL('../../../styles/global.css', import.meta.url)),
  'utf8',
);


function ruleOf(selector: string): string {
  const at = CSS.indexOf(selector);
  expect(at, `в global.css нет правила ${selector}`).toBeGreaterThanOrEqual(0);
  return CSS.slice(at, CSS.indexOf('}', at));
}

describe('углы доски', () => {
  it.each([
    ["[data-board][data-orientation='white'] [data-square='a8']", 'border-top-left-radius'],
    ["[data-board][data-orientation='white'] [data-square='h8']", 'border-top-right-radius'],
    ["[data-board][data-orientation='white'] [data-square='a1']", 'border-bottom-left-radius'],
    ["[data-board][data-orientation='white'] [data-square='h1']", 'border-bottom-right-radius'],
    ["[data-board][data-orientation='black'] [data-square='h1']", 'border-top-left-radius'],
    ["[data-board][data-orientation='black'] [data-square='a1']", 'border-top-right-radius'],
    ["[data-board][data-orientation='black'] [data-square='h8']", 'border-bottom-left-radius'],
    ["[data-board][data-orientation='black'] [data-square='a8']", 'border-bottom-right-radius'],
  ])('%s скругляет %s', (selector, property) => {
    expect(ruleOf(selector)).toContain(`${property}: var(--radius-sm)`);
  });

  it('внутренний узел клетки наследует радиус — подсветка не рисует квадратный угол', () => {
    expect(ruleOf('[data-board] [data-square] > div')).toContain('border-radius: inherit');
  });
});
