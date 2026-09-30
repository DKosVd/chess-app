import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';



const css = readFileSync(fileURLToPath(new URL('./global.css', import.meta.url)), 'utf8');


function layerBody(name: string): string {
  const start = css.indexOf(`@layer ${name} {`);
  if (start < 0) throw new Error(`В global.css нет слоя @layer ${name}`);

  const open = css.indexOf('{', start);
  const nextLayer = css.indexOf('\n@layer ', open);
  const close = css.indexOf('\n}', open);
  const end = nextLayer > 0 ? Math.min(nextLayer, close) : close;

  if (open < 0 || close < 0 || end < 0) throw new Error(`Слой ${name} не закрыт`);
  return css.slice(open + 1, end);
}

const base = layerBody('base');
const utilities = layerBody('utilities');

describe('Служебные классы каркаса', () => {
  it('.pad-nav-bar объявлен в base: иначе он перебивает lg:pb-0 каркаса', () => {
    
    expect(base).toContain('.pad-nav-bar');
    expect(utilities).not.toContain('.pad-nav-bar');
  });

  it('.hit-target объявлен в base: иначе position: relative перебивает absolute ручки доски', () => {
    
    
    expect(base).toContain('.hit-target');
    expect(base).toContain('.hit-target::after');
    expect(utilities).not.toContain('.hit-target');
  });

  it('.pad-safe-bottom остаётся в utilities: он побеждает паддинги нижней поверхности', () => {
    
    
    expect(utilities).toContain('.pad-safe-bottom');
  });
});
