import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';



const API_DIR = fileURLToPath(new URL('./api/', import.meta.url));
const SPEC_FILE = fileURLToPath(new URL('../openapi.yaml', import.meta.url));


function normalize(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0] ?? '';
  
  
  
  const withoutTrailingQuery = withoutQuery.replace(/([^/])\$\{[^}]*\}$/, '$1');
  const templated = withoutTrailingQuery.replace(/\$\{[^}]*\}/g, '{}');
  return templated.length > 1 && templated.endsWith('/') ? templated.slice(0, -1) : templated;
}


function clientPaths(): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const file of readdirSync(API_DIR)) {
    if (!file.endsWith('.ts') || file.endsWith('.test.ts')) continue;
    const source = readFileSync(`${API_DIR}${file}`, 'utf8');
    for (const match of source.matchAll(/request<[^>]*>\(\s*[`'](\/[^`']+)[`']/g)) {
      const path = normalize(match[1] ?? '');
      if (!path.startsWith('/')) continue;
      found.set(path, [...(found.get(path) ?? []), file]);
    }
  }
  return found;
}


function specPaths(): Set<string> {
  const spec = readFileSync(SPEC_FILE, 'utf8');
  const paths = new Set<string>();
  for (const line of spec.split('\n')) {
    const match = /^ {2}(\/\S*):$/.exec(line);
    if (match?.[1]) paths.add(normalize(match[1].replace(/\{[^}]+\}/g, '{}')));
  }
  return paths;
}

describe('Контракт: пути клиента существуют в openapi', () => {
  it('каждый путь, который зовёт клиент, объявлен в контракте', () => {
    
    const spec = specPaths();
    const client = clientPaths();
    expect(client.size).toBeGreaterThan(20);

    
    const missing = [...client.keys()].filter((path) => !spec.has(path));
    expect(missing).toEqual([]);
  });

  it('клиент не зовёт админских ручек', () => {
    
    const admin = [...clientPaths().keys()].filter((path) => path.includes('/admin'));
    expect(admin).toEqual([]);
  });
});

describe('Контракт: поля, которые читает клиент', () => {
  
  const spec = readFileSync(SPEC_FILE, 'utf8');

  it('план дня рассказывает про слабые места и шаг рейтинга', () => {
    
    expect(spec).toContain('weakSpotDay:');
    expect(spec).toContain('weakSpotCategories:');
    expect(spec).toMatch(/ratingChange:[\s\S]{0,200}RatingChange/);
  });

  it('бот умеет играть за любую сторону и приходит с пресетом часов', () => {
    
    expect(spec).toMatch(/side: \{ type: string, enum: \[WHITE, BLACK, ANY\]/);
    expect(spec).toMatch(/timeControl: \{ type: string, nullable: true, example: "5\+10"/);
  });

  it('каталог курсов отдаёт изученность линий и главы', () => {
    
    expect(spec).toContain('learnedCount:');
    expect(spec).toContain('learned:');
  });

  it('фильтр дриллов — семейство и точный вариант, а не старые `q`/`eco`', () => {
    
    const start = spec.indexOf('/drills/{kind}/next:');
    expect(start).toBeGreaterThan(-1);
    const section = spec.slice(start, spec.indexOf('/drills/players:', start));

    
    
    expect(section).toMatch(/name: family/);
    expect(section).toMatch(/name: opening\b/);
    expect(section).not.toMatch(/name: eco\b/);
    expect(section).not.toMatch(/name: opponent\b/);
  });
});
