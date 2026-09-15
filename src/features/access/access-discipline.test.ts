import { describe, expect, it } from 'vitest';



const SOURCES = import.meta.glob(
  ['../../pages/**/*.{ts,tsx}', '../../components/**/*.{ts,tsx}', '../../features/**/*.{ts,tsx}'],
  { query: '?raw', import: 'default', eager: true },
);


const TIER_COMPARE = /\btier\s*[!=]={1,2}\s*['"]/;

function violations(): string[] {
  const found: string[] = [];
  for (const [path, raw] of Object.entries(SOURCES)) {
    
    
    if (!path.startsWith('../../')) continue;
    if (path.includes('/features/access/')) continue;
    if (/\.(?:test|integration\.test)\.tsx?$/.test(path)) continue;
    const code = raw as string;
    code.split('\n').forEach((line, index) => {
      if (TIER_COMPARE.test(line)) found.push(`${path}:${index + 1}`);
    });
  }
  return found;
}

describe('Правило доступа: тир сравнивается только в features/access', () => {
  it('вне features/access нет ни одного сравнения тира', () => {
    
    const found = violations();

    
    expect(found, `Нарушения:\n${found.join('\n')}`).toEqual([]);
  });
});
