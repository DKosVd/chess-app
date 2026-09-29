


export type BlockKind =
  | 'card'
  | 'chart'
  | 'radar'
  | 'video'
  | 'meter'
  | 'board'
  | 'nav'
  | 'moves'
  | 'turn'
  | 'field'
  | 'header'
  | 'chips'
  | 'list'
  | 'tiles'
  | 'grid'
  | 'form';


export interface Block {
  kind: BlockKind;
  children: Block[];
}


const DATA_BLOCKS: ReadonlySet<string> = new Set(['list', 'tiles', 'grid']);

function tokens(element: Element): string[] {
  return (element.getAttribute('class') ?? '').split(/\s+/).filter(Boolean);
}

function classHas(element: Element, part: string): boolean {
  return (element.getAttribute('class') ?? '').includes(part);
}


function blockKindOf(element: Element): BlockKind | null {
  const marker = element.getAttribute('data-shape');
  if (marker) return marker as BlockKind;
  if (element.tagName === 'HEADER') return 'header';
  if (element.tagName === 'FORM') return 'form';
  if (element.tagName === 'UL') {
    if (classHas(element, 'minmax(15rem')) return 'tiles';
    
    return tokens(element).some((token) => token.includes('grid-cols')) ? 'grid' : 'list';
  }
  return null;
}


export function blockTreeOf(root: Element): Block {
  
  const childrenOf = (parent: Element): Block[] => {
    const found: Block[] = [];
    for (const child of parent.children) {
      const kind = blockKindOf(child);
      if (!kind) {
        found.push(...childrenOf(child));
        continue;
      }
      found.push({ kind, children: DATA_BLOCKS.has(kind) ? [] : childrenOf(child) });
    }
    return found;
  };

  return { kind: 'board', children: childrenOf(root) };
}


export type ShapeMode = 'strict' | 'board';


const BOARD_BLOCKS: ReadonlySet<string> = new Set(['board']);


function kinds(children: Block[]): string[] {
  return children.map((child) => child.kind);
}


function allKinds(root: Block): Set<string> {
  const found = new Set<string>();
  const walk = (block: Block): void => {
    for (const child of block.children) {
      found.add(child.kind);
      walk(child);
    }
  };
  walk(root);
  return found;
}


function sequence(children: Block[]): string {
  return kinds(children).join(' → ') || '—';
}


export interface ShapeMismatch {
  
  path: string;
  page: string;
  shape: string;
}


export function diffBlockTree(
  page: Block,
  shape: Block,
  mode: ShapeMode = 'strict',
): ShapeMismatch[] {
  if (mode === 'board') {
    const pageKinds = allKinds(page);
    const shapeKinds = allKinds(shape);
    return [...BOARD_BLOCKS]
      .filter((kind) => pageKinds.has(kind) !== shapeKinds.has(kind))
      .map((kind) => ({
        path: `блок «${kind}»`,
        page: pageKinds.has(kind) ? 'есть' : 'нет',
        shape: shapeKinds.has(kind) ? 'есть' : 'нет',
      }));
  }

  const walk = (pageBlock: Block, shapeBlock: Block, path: string): ShapeMismatch[] => {
    if (sequence(pageBlock.children) !== sequence(shapeBlock.children)) {
      return [
        {
          path: path || 'страница',
          page: sequence(pageBlock.children),
          shape: sequence(shapeBlock.children),
        },
      ];
    }
    const mismatches: ShapeMismatch[] = [];
    for (let index = 0; index < pageBlock.children.length; index += 1) {
      const next = pageBlock.children[index];
      const shapeNext = shapeBlock.children[index];
      if (!next || !shapeNext) continue;
      mismatches.push(...walk(next, shapeNext, path ? `${path} → ${next.kind}` : next.kind));
    }
    return mismatches;
  };

  return walk(page, shape, '');
}


export function formatShapeDiff(mismatches: ShapeMismatch[]): string {
  const lines = mismatches.map(
    (item) => `  ${item.path}:\n    страница: ${item.page}\n    форма:    ${item.shape}`,
  );
  return [
    'Форма ожидания разошлась со страницей — поправь её сборку (`*-skeleton.tsx`):',
    ...lines,
  ].join('\n');
}
