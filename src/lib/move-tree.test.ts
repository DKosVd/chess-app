import { describe, expect, it } from 'vitest';
import {
  ROOT_NODE_ID,
  appendMove,
  branchIds,
  canPromoteVariation,
  childByUci,
  childNodes,
  createMoveTree,
  mainlineEndId,
  mainlineSans,
  moveListTokens,
  nodePath,
  pathSans,
  promoteVariation,
  removeBranch,
  siblingVariationId,
  type MoveTree,
} from './move-tree';




const ROOT_FEN = 'root';


const BLACK_START_FEN = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';


function play(san: string, uci: string) {
  return { san, uci, before: `before:${uci}`, after: `after:${uci}` };
}


function scene() {
  let tree = createMoveTree(ROOT_FEN);
  const id: Record<string, string> = {};
  const put = (parentId: string, san: string, uci: string): void => {
    const result = appendMove(tree, parentId, play(san, uci));
    if (!result) throw new Error(`нет родителя ${parentId}`);
    tree = result.tree;
    id[san] = result.nodeId;
  };

  put(ROOT_NODE_ID, 'e4', 'e2e4');
  put(ROOT_NODE_ID, 'd4', 'd2d4');
  put(id.e4, 'e5', 'e7e5');
  put(id.e5, 'Nf3', 'g1f3');
  put(id.e5, 'Bc4', 'f1c4');
  put(id.Bc4, 'Nc6', 'b8c6');

  return { tree, id };
}


function menuTree() {
  let tree = createMoveTree(ROOT_FEN);
  const id: Record<string, string> = {};
  const put = (parentId: string, san: string, uci: string): void => {
    const result = appendMove(tree, parentId, play(san, uci));
    if (!result) throw new Error(`нет родителя ${parentId}`);
    tree = result.tree;
    id[san] = result.nodeId;
  };

  put(ROOT_NODE_ID, 'e4', 'e2e4');
  put(ROOT_NODE_ID, 'd4', 'd2d4');
  put(id.e4, 'e5', 'e7e5');
  put(id.e5, 'Nf3', 'g1f3');
  put(id.e5, 'Bc4', 'f1c4');

  return { tree, id };
}


function render(tree: MoveTree): string {
  return moveListTokens(tree)
    .map((token) => {
      if (token.kind === 'number') return token.text;
      if (token.kind === 'move') return token.san;
      return token.kind === 'open' ? '(' : ')';
    })
    .join(' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')');
}


function hasNoDanglingChildren(tree: MoveTree): boolean {
  for (const node of tree.nodes.values()) {
    if (node.children.some((childId) => !tree.nodes.has(childId))) return false;
  }
  return true;
}


function linearTree() {
  let tree = createMoveTree(ROOT_FEN);
  const e4 = appendMove(tree, ROOT_NODE_ID, play('e4', 'e2e4'))!;
  tree = e4.tree;
  const e5 = appendMove(tree, e4.nodeId, play('e5', 'e7e5'))!;
  tree = e5.tree;
  return { tree, e5Id: e5.nodeId };
}


function blackBranchTree() {
  let tree = createMoveTree(ROOT_FEN);
  const e4 = appendMove(tree, ROOT_NODE_ID, play('e4', 'e2e4'))!;
  tree = e4.tree;
  const e5 = appendMove(tree, e4.nodeId, play('e5', 'e7e5'))!;
  tree = e5.tree;
  const c5 = appendMove(tree, e4.nodeId, play('c5', 'c7c5'))!;
  tree = c5.tree;
  return { tree, e5Id: e5.nodeId, c5Id: c5.nodeId };
}

describe('Дерево ходов: структура', () => {
  it('пустое дерево — только корень без главной линии', () => {
    
    const tree = createMoveTree(ROOT_FEN);

    
    expect(tree.nodes.size).toBe(1);
    expect(tree.nodes.get(ROOT_NODE_ID)?.ply).toBe(0);
    expect(mainlineSans(tree)).toEqual([]);
    expect(moveListTokens(tree)).toEqual([]);
    expect(nodePath(tree, ROOT_NODE_ID)).toHaveLength(1);
  });

  it('первый ребёнок — главная линия, повтор хода не создаёт дубль', () => {
    
    const { tree, id } = scene();

    
    const e4 = childByUci(tree, ROOT_NODE_ID, 'e2e4');

    
    expect(e4).toBe(id.e4);
    expect(tree.nodes.get(ROOT_NODE_ID)?.children[0]).toBe(id.e4);
    expect(childByUci(tree, ROOT_NODE_ID, 'e2e4')).toBe(id.e4);
  });

  it('главная линия идёт по первым детям, путь и глубина узла — по родителю', () => {
    
    const { tree, id } = scene();

    
    expect(mainlineSans(tree).join(' ')).toBe('e4 e5 Nf3');
    expect(tree.nodes.get(id.Nc6)?.ply).toBe(4);
    expect(pathSans(tree, id.Nc6).join(' ')).toBe('e4 e5 Bc4 Nc6');
    expect(mainlineEndId(tree, ROOT_NODE_ID)).toBe(id.Nf3);
    expect(childNodes(tree)).toHaveLength(6);
  });
});

describe('Дерево ходов: список ходов', () => {
  it('главная линия, вариации в скобках после своего хода', () => {
    
    const { tree } = scene();

    
    expect(render(tree)).toBe('1. e4 (1. d4) 1... e5 2. Nf3 (2. Bc4 Nc6)');
  });

  it('вложенная вариация печатается один раз', () => {
    
    const { tree } = menuTree();

    
    expect(render(tree)).toBe('1. e4 (1. d4) 1... e5 2. Nf3 (2. Bc4)');
  });

  it('ветка с хода чёрных нумеруется с многоточием', () => {
    
    const { tree } = blackBranchTree();

    
    expect(render(tree)).toBe('1. e4 e5 (1... c5)');
  });

  it('партия за чёрных: нумерация идёт от стартового FEN', () => {
    
    let tree = createMoveTree(BLACK_START_FEN);
    const e5 = appendMove(tree, ROOT_NODE_ID, play('e5', 'e7e5'))!;
    tree = e5.tree;
    const nf3 = appendMove(tree, e5.nodeId, play('Nf3', 'g1f3'))!;
    tree = nf3.tree;

    
    expect(render(tree)).toBe('1... e5 2. Nf3');
  });
});

describe('Дерево ходов: переключение вариантов', () => {
  it('при переключении встаём на соседнюю ветку той же глубины', () => {
    
    const { tree, id } = scene();

    
    expect(siblingVariationId(tree, id.Nf3, 1)).toBe(id.Bc4);
    expect(siblingVariationId(tree, id.Bc4, -1)).toBe(id.Nf3);
  });

  it('сосед короче — встаём на его конец', () => {
    
    const { tree, id } = scene();

    
    expect(siblingVariationId(tree, id.Nc6, 1)).toBe(id.Nf3);
  });

  it('переключение циклическое', () => {
    
    const { tree, e5Id, c5Id } = blackBranchTree();

    
    expect(siblingVariationId(tree, e5Id, 1)).toBe(c5Id);
    expect(siblingVariationId(tree, c5Id, -1)).toBe(e5Id);
  });

  it('переключать нечего: от корня и в линии без альтернатив', () => {
    
    const empty = createMoveTree(ROOT_FEN);
    const { tree, e5Id } = linearTree();

    
    expect(siblingVariationId(empty, ROOT_NODE_ID, 1)).toBeNull();
    expect(siblingVariationId(tree, e5Id, 1)).toBeNull();
    expect(siblingVariationId(tree, e5Id, -1)).toBeNull();
  });
});

describe('Дерево ходов: повышение вариации до главной', () => {
  it('повышать можно вариацию, но не главную и не корень', () => {
    
    const { tree, id } = menuTree();

    
    expect(canPromoteVariation(tree, id.d4)).toBe(true);
    expect(canPromoteVariation(tree, id.e4)).toBe(false);
    expect(canPromoteVariation(tree, ROOT_NODE_ID)).toBe(false);
    expect(promoteVariation(tree, id.e4)).toBeNull();
    expect(promoteVariation(tree, ROOT_NODE_ID)).toBeNull();
    expect(promoteVariation(tree, 'nope')).toBeNull();
  });

  it('повышенная ветка становится главной, прежняя остаётся вариацией', () => {
    
    const { tree, id } = menuTree();

    
    const promoted = promoteVariation(tree, id.d4);

    
    expect(promoted?.nodes.get(ROOT_NODE_ID)?.children[0]).toBe(id.d4);
    expect(promoted?.nodes.size).toBe(tree.nodes.size);
    expect(promoted && childByUci(promoted, ROOT_NODE_ID, 'e2e4')).toBe(id.e4);
    expect(promoted && mainlineSans(promoted).join(' ')).toBe('d4');
    expect(promoted && render(promoted)).toBe('1. d4 (1. e4 e5 2. Nf3 (2. Bc4))');
    expect(promoted && canPromoteVariation(promoted, id.d4)).toBe(false);
  });

  it('повышение внутри ветки трогает только детей того же родителя', () => {
    
    const { tree, id } = menuTree();

    
    const promoted = promoteVariation(tree, id.Bc4);

    
    expect(promoted?.nodes.get(id.e5)?.children).toEqual([id.Bc4, id.Nf3]);
    expect(promoted?.nodes.get(ROOT_NODE_ID)?.children).toEqual([id.e4, id.d4]);
    expect(promoted && render(promoted)).toBe('1. e4 (1. d4) 1... e5 2. Bc4 (2. Nf3)');
  });
});

describe('Дерево ходов: удаление ветки', () => {
  it('поддерево считается вместе с потомками', () => {
    
    const { tree, id } = menuTree();

    
    expect(branchIds(tree, id.e4)).toHaveLength(4);
    expect(branchIds(tree, id.Bc4)).toHaveLength(1);
  });

  it('удаление поддерева убирает его целиком, вид уходит на родителя', () => {
    
    const { tree, id } = menuTree();

    
    const removed = removeBranch(tree, id.e4);

    
    expect(removed?.tree.nodes.size).toBe(tree.nodes.size - 4);
    expect(removed?.tree.nodes.get(ROOT_NODE_ID)?.children).toEqual([id.d4]);
    expect(removed?.parentId).toBe(ROOT_NODE_ID);
    expect(removed && mainlineSans(removed.tree).join(' ')).toBe('d4');
    expect(removed && hasNoDanglingChildren(removed.tree)).toBe(true);
  });

  it('удаление листа не трогает главную линию', () => {
    
    const { tree, id } = menuTree();

    
    const removed = removeBranch(tree, id.Bc4);

    
    expect(removed?.tree.nodes.get(id.e5)?.children).toEqual([id.Nf3]);
    expect(removed?.parentId).toBe(id.e5);
    expect(removed && mainlineSans(removed.tree).join(' ')).toBe('e4 e5 Nf3');
    expect(removed && render(removed.tree)).toBe('1. e4 (1. d4) 1... e5 2. Nf3');
  });

  it('после удаления главного хода главной становится следующая ветка', () => {
    
    const { tree, id } = menuTree();

    
    const removed = removeBranch(tree, id.Nf3)!;

    
    expect(mainlineSans(removed.tree).join(' ')).toBe('e4 e5 Bc4');
    expect(removed.tree.nextId).toBe(tree.nextId);
    const added = appendMove(removed.tree, id.e5, play('Bb5', 'f1b5'))!;
    expect(removed.tree.nodes.has(added.nodeId)).toBe(false);
    expect(hasNoDanglingChildren(added.tree)).toBe(true);
  });

  it('корень и неизвестный узел не удаляются', () => {
    
    const { tree } = menuTree();

    
    expect(removeBranch(tree, ROOT_NODE_ID)).toBeNull();
    expect(removeBranch(tree, 'nope')).toBeNull();
  });
});
