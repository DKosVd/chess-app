import { describe, expect, it } from 'vitest';
import { blockTreeOf, diffBlockTree, formatShapeDiff } from './page-shape';




function mount(html: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  return host;
}

describe('Дерево блоков', () => {
  it('видит блоки сквозь обёртки и не заглядывает внутрь списков', () => {
    
    const root = mount(`
      <main>
        <div class="px-4">
          <header>шапка</header>
        </div>
        <div class="grid">
          <div data-shape="card">
            <div data-shape="chart"></div>
          </div>
          <ul class="grid gap-4">
            <li><div data-shape="card"></div></li>
            <li><div data-shape="card"></div></li>
          </ul>
        </div>
      </main>
    `);

    
    const tree = blockTreeOf(root.querySelector('main') as HTMLElement);

    
    expect(tree.children.map((child) => child.kind)).toEqual(['header', 'card', 'list']);
    expect(tree.children[1]?.children.map((child) => child.kind)).toEqual(['chart']);
    expect(tree.children[2]?.children).toEqual([]);
  });

  it('различает список строк, плитки превью и сетку', () => {
    
    const root = mount(`
      <div>
        <ul class="flex flex-col gap-2"></ul>
        <ul class="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4"></ul>
        <ul class="grid gap-4 sm:grid-cols-2"></ul>
      </div>
    `);

    
    expect(blockTreeOf(root).children.map((child) => child.kind)).toEqual([
      'list',
      'tiles',
      'grid',
    ]);
  });
});

describe('Сверка страницы и формы', () => {
  it('молчит, когда блоки и порядок совпали', () => {
    
    const page = mount(`<main><header></header><div data-shape="card"></div></main>`);
    const shape = mount(`<div><header></header><div data-shape="card"></div></div>`);

    
    expect(
      diffBlockTree(blockTreeOf(page.querySelector('main') as HTMLElement), blockTreeOf(shape)),
    ).toEqual([]);
  });

  it('называет блок, которого нет в форме, и наоборот', () => {
    
    const page = mount(`<main><header></header><div data-shape="card"></div></main>`);
    const shape = mount(`<div><header></header></div>`);

    
    const mismatches = diffBlockTree(
      blockTreeOf(page.querySelector('main') as HTMLElement),
      blockTreeOf(shape),
    );

    
    expect(mismatches).toHaveLength(1);
    expect(mismatches[0]?.page).toContain('card');
    expect(formatShapeDiff(mismatches)).toContain('поправь её сборку');
  });

  it('в режиме доски сравнивает только место доски', () => {
    
    const page = mount(`<main><div data-shape="board"></div><div data-shape="moves"></div></main>`);
    const shape = mount(`<div><div data-shape="board"></div><div data-shape="nav"></div></div>`);

    
    expect(
      diffBlockTree(
        blockTreeOf(page.querySelector('main') as HTMLElement),
        blockTreeOf(shape),
        'board',
      ),
    ).toEqual([]);
  });
});
