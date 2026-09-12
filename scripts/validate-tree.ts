
import {
  ROOT_NODE_ID,
  appendMove,
  childByUci,
  childNodes,
  createMoveTree,
  mainlineEndId,
  mainlineSans,
  moveListTokens,
  nodePath,
  pathSans,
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

if (failed === 0) {
  console.log('Дерево ходов: все проверки пройдены');
} else {
  console.log(`Провалено проверок: ${failed}`);
  process.exit(1);
}
