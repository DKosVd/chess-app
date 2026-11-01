import { describe, expect, it } from 'vitest';
import {
  ROOT_NODE_ID,
  appendMove,
  appendMoveStrict,
  branchIds,
  canPromoteLine,
  canPromoteVariation,
  childByUci,
  childNodes,
  createMoveTree,
  mainlineEndId,
  mainlineSans,
  moveListTokens,
  nodeById,
  nodePath,
  pathSans,
  promoteLine,
  promoteVariation,
  removeBranch,
  setComment,
  setEvaluation,
  setMarkup,
  siblingVariationId,
  type MoveTree,
} from './move-tree';
import { treeToPgn } from './pgn';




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


function treeWithoutNode(tree: MoveTree, nodeId: string): MoveTree {
  const nodes = new Map(tree.nodes);
  nodes.delete(nodeId);
  return { ...tree, nodes };
}


function treeWithStaleChild(tree: MoveTree, parentId: string, ghostId = 'ghost'): MoveTree {
  const nodes = new Map(tree.nodes);
  const parent = nodes.get(parentId);
  if (!parent) throw new Error(`нет родителя ${parentId}`);
  nodes.set(parentId, { ...parent, children: [...parent.children, ghostId] });
  return { ...tree, nodes };
}


function treeWithDetachedChild(tree: MoveTree, childId: string): MoveTree {
  const nodes = new Map(tree.nodes);
  const child = nodes.get(childId);
  if (!child?.parentId) throw new Error('нужен не корень');
  const parent = nodes.get(child.parentId);
  if (!parent) throw new Error('нет родителя');
  nodes.set(parent.id, {
    ...parent,
    children: parent.children.filter((id) => id !== childId),
  });
  return { ...tree, nodes };
}


function treeWithOrphanNode(tree: MoveTree, nodeId: string): MoveTree {
  const nodes = new Map(tree.nodes);
  const node = nodes.get(nodeId);
  if (!node) throw new Error(`нет узла ${nodeId}`);
  nodes.set(nodeId, { ...node, parentId: null });
  return { ...tree, nodes };
}


function treeWithNullSan(tree: MoveTree, nodeId: string): MoveTree {
  const nodes = new Map(tree.nodes);
  const node = nodes.get(nodeId);
  if (!node) throw new Error(`нет узла ${nodeId}`);
  nodes.set(nodeId, { ...node, san: null });
  return { ...tree, nodes };
}


function treeWithNullUci(tree: MoveTree, nodeId: string): MoveTree {
  const nodes = new Map(tree.nodes);
  const node = nodes.get(nodeId);
  if (!node) throw new Error(`нет узла ${nodeId}`);
  nodes.set(nodeId, { ...node, uci: null });
  return { ...tree, nodes };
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


function threeBranchTree() {
  let tree = createMoveTree(ROOT_FEN);
  const id: Record<string, string> = {};
  const put = (san: string, uci: string): void => {
    const result = appendMove(tree, ROOT_NODE_ID, play(san, uci));
    if (!result) throw new Error('нет корня');
    tree = result.tree;
    id[san] = result.nodeId;
  };

  put('e4', 'e2e4');
  put('d4', 'd2d4');
  put('c4', 'c2c4');

  return { tree, id };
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

  it('токен хода несёт координаты: по ним список печатает полную запись', () => {
    
    const { tree } = scene();

    
    const moves = moveListTokens(tree).filter((token) => token.kind === 'move');

    
    
    expect(moves.map((move) => move.uci)).toEqual(['e2e4', 'd2d4', 'e7e5', 'g1f3', 'f1c4', 'b8c6']);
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

describe('Дерево ходов: повышение всей линии до главной', () => {
  it('линия поднимается на каждом полуходе, а не только на выбранном', () => {
    
    const { tree, id } = scene();

    
    const promoted = promoteLine(tree, id.Nc6);

    
    expect(promoted && mainlineSans(promoted).join(' ')).toBe('e4 e5 Bc4 Nc6');
    expect(promoted?.nodes.get(id.e5)?.children[0]).toBe(id.Bc4);
    expect(promoted && render(promoted)).toBe('1. e4 (1. d4) 1... e5 2. Bc4 (2. Nf3) 2... Nc6');
  });

  it('главная линия и уже поднятая ветка — поднимать нечего', () => {
    
    const { tree, id } = scene();

    
    expect(canPromoteLine(tree, id.Nf3)).toBe(false);
    expect(promoteLine(tree, id.Nf3)).toBeNull();
    expect(canPromoteLine(tree, ROOT_NODE_ID)).toBe(false);
    expect(promoteLine(tree, 'nope')).toBeNull();

    
    expect(canPromoteLine(tree, id.Nc6)).toBe(true);
    const once = promoteLine(tree, id.Nc6);
    expect(once && canPromoteLine(once, id.Nc6)).toBe(false);
  });

  it('подъём линии не теряет вариации и не меняет позиции', () => {
    
    const { tree, id } = scene();

    
    const promoted = promoteLine(tree, id.Nc6);

    
    expect(promoted?.nodes.size).toBe(tree.nodes.size);
    expect(promoted && childByUci(promoted, ROOT_NODE_ID, 'd2d4')).toBe(id.d4);
    expect(promoted?.nodes.get(id.e5)?.children).toEqual([id.Bc4, id.Nf3]);
    expect(promoted?.nodes.get(id.Nc6)?.after).toBe(tree.nodes.get(id.Nc6)?.after);
  });
});

describe('Дерево ходов: комментарий к полуходу', () => {
  it('ставит и заменяет текст, не трогая остальные узлы', () => {
    
    const { tree, id } = menuTree();

    
    const withComment = setComment(tree, id.e5, '  здесь важно  ');
    const replaced = withComment && setComment(withComment, id.e5, 'другой текст');

    
    expect(withComment?.nodes.get(id.e5)?.comment).toBe('здесь важно');
    expect(replaced?.nodes.get(id.e5)?.comment).toBe('другой текст');
    expect(replaced?.nodes.size).toBe(tree.nodes.size);
    expect(replaced?.nodes.get(id.e4)?.comment).toBeUndefined();
  });

  it('пустой текст убирает комментарий, а не оставляет пустую строку', () => {
    
    const { tree, id } = menuTree();
    const withComment = setComment(tree, id.e5, 'заметка');

    
    const cleared = withComment && setComment(withComment, id.e5, '   ');

    
    expect(cleared?.nodes.get(id.e5)?.comment).toBeUndefined();
  });

  it('чужой узел и тот же текст — без изменений', () => {
    
    const { tree, id } = menuTree();
    const withComment = setComment(tree, id.e5, 'заметка');

    
    expect(setComment(tree, 'nope', 'x')).toBeNull();
    expect(withComment && setComment(withComment, id.e5, 'заметка')).toBeNull();
  });
});

describe('Дерево ходов: оценка полухода', () => {
  it('ставит число и знак вместе и по отдельности', () => {
    
    const { tree, id } = menuTree();

    
    const both = setEvaluation(tree, id.e5, { evaluation: '⩲', evalCp: 50 });
    const onlyNumber = setEvaluation(tree, id.e5, { evalCp: -120 });

    
    expect(both?.nodes.get(id.e5)?.evaluation).toBe('⩲');
    expect(both?.nodes.get(id.e5)?.evalCp).toBe(50);
    expect(onlyNumber?.nodes.get(id.e5)?.evaluation).toBeUndefined();
    expect(onlyNumber?.nodes.get(id.e5)?.evalCp).toBe(-120);
  });

  it('пустая оценка убирает поля, а не пишет ноль', () => {
    
    const { tree, id } = menuTree();
    const withEval = setEvaluation(tree, id.e5, { evaluation: '±', evalCp: 90 });

    
    const cleared = withEval && setEvaluation(withEval, id.e5, {});

    
    expect(cleared?.nodes.get(id.e5)?.evaluation).toBeUndefined();
    expect(cleared?.nodes.get(id.e5)?.evalCp).toBeUndefined();
  });

  it('чужой узел и та же оценка — без изменений', () => {
    
    const { tree, id } = menuTree();
    const withEval = setEvaluation(tree, id.e5, { evalCp: 30 });

    
    expect(setEvaluation(tree, 'nope', { evalCp: 1 })).toBeNull();
    expect(withEval && setEvaluation(withEval, id.e5, { evalCp: 30 })).toBeNull();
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

describe('Дерево ходов: поиск узла и хода', () => {
  it('узел находится по id, неизвестный id — null', () => {
    
    const { tree, id } = scene();

    
    expect(nodeById(tree, id.Nf3)?.san).toBe('Nf3');
    expect(nodeById(tree, 'nope')).toBeNull();
  });

  it('ход ищется среди детей, неизвестный родитель и ход — null', () => {
    
    const { tree } = scene();

    
    expect(childByUci(tree, ROOT_NODE_ID, 'e2e4')).not.toBeNull();
    expect(childByUci(tree, ROOT_NODE_ID, 'h2h4')).toBeNull();
    expect(childByUci(tree, 'nope', 'e2e4')).toBeNull();
  });

  it('добавить ход можно только к существующему узлу', () => {
    
    const { tree } = scene();

    
    expect(appendMove(tree, ROOT_NODE_ID, play('h4', 'h2h4'))).not.toBeNull();
    expect(appendMove(tree, 'nope', play('h4', 'h2h4'))).toBeNull();
  });

  it('строгое добавление отказывает только на ошибке вызывающего', () => {
    
    const { tree, id } = scene();

    
    const added = appendMoveStrict(tree, id.Nf3, play('Nc6', 'b8c6'));

    
    expect(nodeById(added.tree, added.nodeId)?.san).toBe('Nc6');
    expect(() => appendMoveStrict(tree, 'nope', play('h4', 'h2h4'))).toThrow(/не найден/);
  });

  it('поддерево и сосед ищутся по существующему узлу', () => {
    
    const { tree, id } = scene();

    
    expect(branchIds(tree, 'nope')).toEqual([]);
    expect(siblingVariationId(tree, 'nope', 1)).toBeNull();
    expect(branchIds(tree, id.e4)).toContain(id.e4);
  });
});

describe('Дерево ходов: соседняя ветка длиннее', () => {
  
  function sceneWithLongerSibling() {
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
    put(id.Nf3, 'Nc6', 'b8c6');
    put(id.e5, 'Bc4', 'f1c4');
    put(id.Bc4, 'Bd3', 'f1d3');

    return { tree, id };
  }

  it('переход встаёт на конец соседней ветки той же глубины', () => {
    
    const { tree, id } = sceneWithLongerSibling();

    
    const neighbour = siblingVariationId(tree, id.Bd3, 1);

    
    expect(neighbour).toBe(id.Nc6);
  });
});

describe('Дерево ходов: битая карта узлов', () => {
  it('операции над веткой отвечают отказом, а не падают', () => {
    
    const { tree, id } = scene();
    const broken = treeWithoutNode(tree, id.e4);

    
    expect(canPromoteVariation(broken, id.e5)).toBe(false);
    expect(promoteVariation(broken, id.e5)).toBeNull();
    expect(removeBranch(broken, id.e5)).toBeNull();
    expect(siblingVariationId(broken, id.e5, 1)).toBeNull();
  });

  it('ветка, которую родитель уже не помнит, даёт null', () => {
    
    const { tree, id } = threeBranchTree();
    const broken = treeWithDetachedChild(tree, id.d4);

    
    expect(siblingVariationId(broken, id.d4, 1)).toBeNull();
  });

  it('сосед-призрак не превращается в ход', () => {
    
    const { tree, id } = scene();
    const broken = treeWithStaleChild(treeWithDetachedChild(tree, id.d4), ROOT_NODE_ID);

    
    const neighbour = siblingVariationId(broken, id.e4, 1);

    
    expect(neighbour).toBeNull();
  });

  it('обходы не падают на битых ссылках', () => {
    
    const { tree, id } = scene();
    const ghostFirst = treeWithDetachedChild(treeWithStaleChild(tree, id.e4), id.e5);

    
    expect(mainlineSans(treeWithoutNode(tree, ROOT_NODE_ID))).toEqual([]);
    expect(mainlineSans(ghostFirst)).toEqual(['e4']);
    expect(mainlineEndId(ghostFirst, ROOT_NODE_ID)).toBe(ROOT_NODE_ID);
    expect(mainlineEndId(ghostFirst, 'nope')).toBe('nope');
    
    expect(nodePath(ghostFirst, id.e5).map((node) => node.id)).toEqual([
      ROOT_NODE_ID,
      id.e4,
      id.e5,
    ]);
    expect(nodePath(treeWithoutNode(tree, id.e4), id.e5).map((node) => node.id)).toEqual([id.e5]);
    expect(nodePath(ghostFirst, 'nope')).toEqual([]);
  });

  it('поддерево считается и при битой ссылке внутри ветки', () => {
    
    const { tree, id } = scene();
    const broken = treeWithStaleChild(tree, id.e4);

    
    const ids = branchIds(broken, id.e4);

    
    expect(ids).toContain(id.e4);
    expect(ids).toContain(id.Nc6);
    expect(ids).toContain('ghost');
  });

  it('ссылка на удалённый узел не печатается в списке', () => {
    
    const broken = treeWithStaleChild(scene().tree, ROOT_NODE_ID);

    
    const tokens = moveListTokens(broken);

    
    expect(tokens.some((token) => token.kind === 'move' && token.nodeId === 'ghost')).toBe(false);
    expect(render(broken)).toContain('1. e4');
  });

  it('ход без координат печатается без них: полная запись откатится к краткой', () => {
    
    const { tree, id } = scene();

    
    const moves = moveListTokens(treeWithNullUci(tree, id.e4)).filter(
      (token) => token.kind === 'move',
    );

    
    expect(moves[0]?.uci).toBeUndefined();
    expect(moves[1]?.uci).toBe('d2d4');
  });

  it('узел без родителя и ход без SAN в списке не ломают печать', () => {
    
    const { tree, id } = scene();
    const orphan = treeWithNullSan(treeWithOrphanNode(tree, id.e4), id.e4);

    
    const tokens = moveListTokens(orphan);

    
    expect(
      tokens.some((token) => token.kind === 'move' && token.san === '' && token.ply === 1),
    ).toBe(true);
    expect(render(orphan)).toBe('1.  e5 2. Nf3 (2. Bc4 Nc6)');
  });
});

describe('Дерево ходов: разметка позиции', () => {
  it('нарисованное на доске уезжает в PGN, а пустая разметка убирает поле', () => {
    
    const { tree, e5Id } = linearTree();
    const markup = {
      arrows: [{ from: 'd1', to: 'd4', color: 'green' as const }],
      squares: [{ square: 'f3', color: 'red' as const }],
    };

    
    const withMarkup = setMarkup(tree, e5Id, markup);

    
    expect(withMarkup).not.toBeNull();
    expect(withMarkup?.nodes.get(e5Id)?.markup).toEqual(markup);
    expect(treeToPgn(withMarkup as MoveTree)).toContain('{ [%cal Gd1d4] [%csl Rf3] }');

    
    expect(setMarkup(withMarkup as MoveTree, e5Id, markup)).toBeNull();

    
    const recolored = setMarkup(withMarkup as MoveTree, e5Id, {
      arrows: [{ from: 'd1', to: 'd4', color: 'blue' }],
      squares: [{ square: 'f3', color: 'green' }],
    });
    expect(recolored?.nodes.get(e5Id)?.markup).toEqual({
      arrows: [{ from: 'd1', to: 'd4', color: 'blue' }],
      squares: [{ square: 'f3', color: 'green' }],
    });

    
    expect(setMarkup(tree, 'нет-такого', markup)).toBeNull();

    
    expect(
      setMarkup(tree, e5Id, { arrows: [], squares: [{ square: 'd4', color: 'green' }] }),
    ).not.toBeNull();
    expect(
      setMarkup(tree, e5Id, { arrows: [{ from: 'a1', to: 'a2', color: 'green' }], squares: [] }),
    ).not.toBeNull();

    
    const cleared = setMarkup(withMarkup as MoveTree, e5Id, undefined);
    expect(cleared?.nodes.get(e5Id)?.markup).toBeUndefined();
    expect(treeToPgn(cleared as MoveTree)).not.toContain('%cal');
  });
});
