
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
} from '../src/lib/move-tree.ts';

let failed = 0;

function check(label: string, condition: boolean, detail = ''): void {
  if (!condition) {
    console.log(`FAIL ${label}${detail ? `: ${detail}` : ''}`);
    failed += 1;
  }
}


function play(san: string, uci: string) {
  return { san, uci, before: `before:${uci}`, after: `after:${uci}` };
}


function build(
  rootFen: string,
  moves: readonly [parentId: string, san: string, uci: string][],
): ReturnType<typeof createMoveTree> {
  let tree = createMoveTree(rootFen);
  for (const [parentId, san, uci] of moves) {
    const result = appendMove(tree, parentId, play(san, uci));
    if (!result) throw new Error(`нет родителя ${parentId}`);
    tree = result.tree;
  }
  return tree;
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


const empty = createMoveTree('root');
check('корень один', empty.nodes.size === 1 && empty.nodes.get(ROOT_NODE_ID)?.ply === 0);
check('пустая главная линия', mainlineSans(empty).length === 0);
check('пустой список токенов', moveListTokens(empty).length === 0);
check('путь до корня — один узел', nodePath(empty, ROOT_NODE_ID).length === 1);



let tree = build('root', [
  [ROOT_NODE_ID, 'e4', 'e2e4'],
  [ROOT_NODE_ID, 'd4', 'd2d4'],
]);
const e4 = childByUci(tree, ROOT_NODE_ID, 'e2e4');
const d4 = childByUci(tree, ROOT_NODE_ID, 'd2d4');
check('ход найден среди детей', e4 !== null && d4 !== null);
check('первый ребёнок — главная линия', tree.nodes.get(ROOT_NODE_ID)?.children[0] === e4);
check('повтор хода не создаёт дубль', childByUci(tree, ROOT_NODE_ID, 'e2e4') === e4);

const e4Move = appendMove(tree, e4!, play('e5', 'e7e5'));
tree = e4Move!.tree;
const nf3 = appendMove(tree, e4Move!.nodeId, play('Nf3', 'g1f3'));
tree = nf3!.tree;
const bc4 = appendMove(tree, e4Move!.nodeId, play('Bc4', 'f1c4'));
tree = bc4!.tree;
const nc6 = appendMove(tree, bc4!.nodeId, play('Nc6', 'b8c6'));
tree = nc6!.tree;

check('главная линия — по первым детям', mainlineSans(tree).join(' ') === 'e4 e5 Nf3');
check('глубина узла = ply родителя + 1', tree.nodes.get(nc6!.nodeId)?.ply === 4);
check(
  'путь до узла',
  pathSans(tree, nc6!.nodeId).join(' ') === 'e4 e5 Bc4 Nc6',
  pathSans(tree, nc6!.nodeId).join(' '),
);
check('дно главной линии', mainlineEndId(tree, ROOT_NODE_ID) === nf3!.nodeId);
check('всего узлов без корня', childNodes(tree).length === 6, String(childNodes(tree).length));


check(
  'раскладка: главная линия + вариация в скобках',
  render(tree) === '1. e4 (1. d4) 1... e5 2. Nf3 (2. Bc4 Nc6)',
  render(tree),
);


let nested = createMoveTree('root');
const push = (parentId: string, san: string, uci: string): string => {
  const result = appendMove(nested, parentId, play(san, uci));
  if (!result) throw new Error(`нет родителя ${parentId}`);
  nested = result.tree;
  return result.nodeId;
};
const nE4 = push(ROOT_NODE_ID, 'e4', 'e2e4');
push(ROOT_NODE_ID, 'd4', 'd2d4');
const nE5 = push(nE4, 'e5', 'e7e5');

push(nE5, 'Nf3', 'g1f3');
push(nE5, 'Bc4', 'f1c4');
check(
  'вложенная вариация один раз',
  render(nested) === '1. e4 (1. d4) 1... e5 2. Nf3 (2. Bc4)',
  render(nested),
);


let blackBranch = createMoveTree('root');
const bE4 = appendMove(blackBranch, ROOT_NODE_ID, play('e4', 'e2e4'));
blackBranch = bE4!.tree;
const bE5 = appendMove(blackBranch, bE4!.nodeId, play('e5', 'e7e5'));
blackBranch = bE5!.tree;
const bC5 = appendMove(blackBranch, bE4!.nodeId, play('c5', 'c7c5'));
blackBranch = bC5!.tree;
check(
  'ветка с хода чёрных: номер с многоточием',
  render(blackBranch) === '1. e4 e5 (1... c5)',
  render(blackBranch),
);


const blackRoot = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
let blackRootLine = createMoveTree(blackRoot);
const brE5 = appendMove(blackRootLine, ROOT_NODE_ID, play('e5', 'e7e5'));
blackRootLine = brE5!.tree;
const brNf3 = appendMove(blackRootLine, brE5!.nodeId, play('Nf3', 'g1f3'));
blackRootLine = brNf3!.tree;
check(
  'партия за чёрных: нумерация от старта',
  render(blackRootLine) === '1... e5 2. Nf3',
  render(blackRootLine),
);


check('от корня перехода нет', siblingVariationId(empty, ROOT_NODE_ID, 1) === null);

let linear = createMoveTree('root');
const lE4 = appendMove(linear, ROOT_NODE_ID, play('e4', 'e2e4'));
linear = lE4!.tree;
const lE5 = appendMove(linear, lE4!.nodeId, play('e5', 'e7e5'));
linear = lE5!.tree;
check('в линии без альтернатив — null', siblingVariationId(linear, lE5!.nodeId, 1) === null);
check('в линии без альтернатив — null назад', siblingVariationId(linear, lE5!.nodeId, -1) === null);
check('альтернатива на той же глубине', siblingVariationId(tree, nf3!.nodeId, 1) === bc4!.nodeId);
check(
  'сосед короче — встаём на его конец',
  siblingVariationId(tree, nc6!.nodeId, 1) === nf3!.nodeId,
);
check('цикл вперёд', siblingVariationId(blackBranch, bE5!.nodeId, 1) === bC5!.nodeId);
check('цикл назад', siblingVariationId(blackBranch, bC5!.nodeId, -1) === bE5!.nodeId);



function menuTree() {
  let current = createMoveTree('root');
  const id: Record<string, string> = {};
  const put = (parentId: string, san: string, uci: string): void => {
    const result = appendMove(current, parentId, play(san, uci));
    if (!result) throw new Error(`нет родителя ${parentId}`);
    current = result.tree;
    id[san] = result.nodeId;
  };
  put(ROOT_NODE_ID, 'e4', 'e2e4');
  put(ROOT_NODE_ID, 'd4', 'd2d4');
  put(id.e4, 'e5', 'e7e5');
  put(id.e5, 'Nf3', 'g1f3');
  put(id.e5, 'Bc4', 'f1c4');
  return { tree: current, id };
}


function noDanglingChildren(tree: ReturnType<typeof createMoveTree>): boolean {
  for (const node of tree.nodes.values()) {
    if (node.children.some((childId) => !tree.nodes.has(childId))) return false;
  }
  return true;
}

const menu = menuTree();
check('главную повышать нечего', canPromoteVariation(menu.tree, menu.id.e4) === false);
check('вариацию повысить можно', canPromoteVariation(menu.tree, menu.id.d4) === true);
check('корень не повышается', canPromoteVariation(menu.tree, ROOT_NODE_ID) === false);
check('повышение главной — null', promoteVariation(menu.tree, menu.id.e4) === null);
check('повышение корня — null', promoteVariation(menu.tree, ROOT_NODE_ID) === null);
check('повышение неизвестного узла — null', promoteVariation(menu.tree, 'nope') === null);

const promotedRoot = promoteVariation(menu.tree, menu.id.d4)!;
check(
  'повышенный стал первым ребёнком',
  promotedRoot.nodes.get(ROOT_NODE_ID)?.children[0] === menu.id.d4,
);
check('узлов не потеряли', promotedRoot.nodes.size === menu.tree.nodes.size);
check(
  'прежняя главная осталась вариацией',
  childByUci(promotedRoot, ROOT_NODE_ID, 'e2e4') === menu.id.e4,
);
check(
  'главная линия — новая',
  mainlineSans(promotedRoot).join(' ') === 'd4',
  mainlineSans(promotedRoot).join(' '),
);
check(
  'PGN-раскладка после повышения',
  render(promotedRoot) === '1. d4 (1. e4 e5 2. Nf3 (2. Bc4))',
  render(promotedRoot),
);
check('повышенный уже главный', canPromoteVariation(promotedRoot, menu.id.d4) === false);


const promotedInner = promoteVariation(menu.tree, menu.id.Bc4)!;
check(
  'внутри ветки: порядок детей',
  promotedInner.nodes.get(menu.id.e5)?.children.join(',') === `${menu.id.Bc4},${menu.id.Nf3}`,
);
check(
  'внутри ветки: корень не тронут',
  promotedInner.nodes.get(ROOT_NODE_ID)?.children.join(',') === `${menu.id.e4},${menu.id.d4}`,
);
check(
  'внутри ветки: главная линия списка',
  render(promotedInner) === '1. e4 (1. d4) 1... e5 2. Bc4 (2. Nf3)',
  render(promotedInner),
);
check(
  'прочие дети сохранили порядок',
  promotedInner.nodes.get(menu.id.e5)?.children[1] === menu.id.Nf3,
);


const del = menuTree();
check('корень не удаляется', removeBranch(del.tree, ROOT_NODE_ID) === null);
check('неизвестный узел не удаляется', removeBranch(del.tree, 'nope') === null);
check(
  'поддерево узла целиком',
  branchIds(del.tree, del.id.e4).length === 4,
  String(branchIds(del.tree, del.id.e4).length),
);
check('поддерево листа — один узел', branchIds(del.tree, del.id.Bc4).length === 1);

const removedMain = removeBranch(del.tree, del.id.e4)!;
check('удалён узел вместе с потомками', removedMain.tree.nodes.size === del.tree.nodes.size - 4);
check(
  'родитель потерял ветку',
  removedMain.tree.nodes.get(ROOT_NODE_ID)?.children.join(',') === del.id.d4,
);
check('вид — на родителя удалённого', removedMain.parentId === ROOT_NODE_ID);
check('главной стала соседняя ветка', mainlineSans(removedMain.tree).join(' ') === 'd4');
check('нет висячих ссылок', noDanglingChildren(removedMain.tree));

const removedVariation = removeBranch(del.tree, del.id.Bc4)!;
check(
  'лист удалён из родителя',
  removedVariation.tree.nodes.get(del.id.e5)?.children.join(',') === del.id.Nf3,
);
check('вид — на родителя удалённого листа', removedVariation.parentId === del.id.e5);
check('главная линия не тронута', mainlineSans(removedVariation.tree).join(' ') === 'e4 e5 Nf3');
check(
  'список после удаления листа',
  render(removedVariation.tree) === '1. e4 (1. d4) 1... e5 2. Nf3',
  render(removedVariation.tree),
);

const removedFirstChild = removeBranch(del.tree, del.id.Nf3)!;
check(
  'главной стал следующий ребёнок',
  mainlineSans(removedFirstChild.tree).join(' ') === 'e4 e5 Bc4',
);
check('ids не переиспользуются', removedFirstChild.tree.nextId === del.tree.nextId);
const afterRemove = appendMove(removedFirstChild.tree, del.id.e5, play('Bb5', 'f1b5'))!;
check('новый ход получает свежий id', !removedFirstChild.tree.nodes.has(afterRemove.nodeId));
check('нет висячих ссылок после удаления', noDanglingChildren(removedFirstChild.tree));

if (failed === 0) {
  console.log('Дерево ходов: все проверки пройдены');
} else {
  console.log(`Провалено проверок: ${failed}`);
  process.exit(1);
}
