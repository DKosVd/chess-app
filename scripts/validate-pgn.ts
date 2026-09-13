
import { Chess, DEFAULT_POSITION } from 'chess.js';
import { ROOT_NODE_ID, appendMove, createMoveTree, type MoveTree } from '../src/lib/move-tree.ts';
import {
  parsePgn,
  pgnFromSans,
  splitPgnGames,
  treeFromPgnNodes,
  treeToPgn,
  type PgnMove,
} from '../src/lib/pgn.ts';

let failed = 0;

function check(label: string, condition: boolean, detail = ''): void {
  if (!condition) {
    console.log(`FAIL ${label}${detail ? `: ${detail}` : ''}`);
    failed += 1;
  }
}


function expectOk(label: string, pgn: string): ReturnType<typeof parsePgn> {
  const result = parsePgn(pgn);
  check(`${label}: разобран`, result.ok, result.ok ? '' : `ошибка ${result.error}`);
  return result;
}

function expectError(label: string, pgn: string, error: string): void {
  const result = parsePgn(pgn);
  check(
    `${label}: ошибка ${error}`,
    !result.ok && result.error === error,
    result.ok ? 'разобрался, хотя не должен' : `получили ${result.error}`,
  );
}


function sansOf(result: ReturnType<typeof parsePgn>): string {
  return result.ok ? result.value.nodes.map((move) => move.san).join(' ') : '';
}


function structure(nodes: readonly PgnMove[]): unknown {
  return nodes.map((move) => [move.san, move.variations.map((line) => structure(line))]);
}


function treeOfLine(startFen: string, sans: readonly string[]): MoveTree {
  const chess = new Chess(startFen);
  let tree = createMoveTree(chess.fen());
  let parentId = ROOT_NODE_ID;
  for (const san of sans) {
    const before = chess.fen();
    const move = chess.move(san);
    const added = appendMove(tree, parentId, {
      san: move.san,
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      before,
      after: chess.fen(),
    });
    if (!added) throw new Error(`не удалось добавить ход ${san}`);
    tree = added.tree;
    parentId = added.nodeId;
  }
  return tree;
}


const simple = expectOk('простая партия', '1. e4 e5 2. Nf3 Nc6 3. Bb5');
if (simple.ok) {
  check(
    'простая: старт стандартный',
    simple.value.startFen === DEFAULT_POSITION,
    simple.value.startFen,
  );
  check('простая: 5 полуходов', simple.value.nodes.length === 5, String(simple.value.nodes.length));
  check('простая: SAN главной линии', sansOf(simple) === 'e4 e5 Nf3 Nc6 Bb5', sansOf(simple));
  check('простая: без вариаций', !simple.value.hasVariations);
  check('простая: одна партия', simple.value.games === 1);
}


const annotated = expectOk(
  'аннотации',
  '1. e4 { [%eval 0.24] [%clk 1:30:54] } e5 $1 2. Nf3 Nc6 ; примечание',
);
if (annotated.ok) {
  check(
    'аннотации: 4 полухода',
    annotated.value.nodes.length === 4,
    String(annotated.value.nodes.length),
  );
}


const rav = expectOk('вариации', '1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6');
if (rav.ok) {
  check('вариации: отмечены', rav.value.hasVariations);
  check('вариации: главная линия', sansOf(rav) === 'e4 e5 Nf3 Nc6', sansOf(rav));
  check('вариации: ничего не потеряно', rav.value.droppedVariations === 0);
  check(
    'вариации: 4 хода главной линии',
    rav.value.nodes.length === 4,
    String(rav.value.nodes.length),
  );
  const variations = rav.value.nodes[1]?.variations ?? [];
  check('вариации: ветка у второго хода', variations.length === 1, String(variations.length));
  check(
    'вариации: SAN ветки',
    variations[0]?.map((move) => move.san).join(' ') === 'c5 Nf3',
    variations[0]?.map((move) => move.san).join(' '),
  );

  
  const tree = treeFromPgnNodes(rav.value.startFen, rav.value.nodes);
  const e4 = tree.nodes.get(ROOT_NODE_ID)?.children[0];
  const siblings = e4 ? (tree.nodes.get(e4)?.children ?? []) : [];
  check('вариации: главная линия первым ребёнком', siblings.length === 2, String(siblings.length));
  check(
    'вариации: порядок e5 → c5',
    siblings.map((id) => tree.nodes.get(id)?.san).join(' ') === 'e5 c5',
    siblings.map((id) => tree.nodes.get(id)?.san).join(' '),
  );
}


const nested = expectOk('вложенные вариации', '1. e4 e5 (1... c5 2. Nf3 (2. Nc3 Nc6)) 2. Nf3');
if (nested.ok) {
  check('вложенные: главная линия', sansOf(nested) === 'e4 e5 Nf3', sansOf(nested));
  const branch = nested.value.nodes[1]?.variations[0] ?? [];
  check(
    'вложенные: ветка с c5',
    branch.map((move) => move.san).join(' ') === 'c5 Nf3',
    branch.map((move) => move.san).join(' '),
  );
  const inner = branch[1]?.variations[0] ?? [];
  check(
    'вложенные: вариация второго уровня',
    inner.map((move) => move.san).join(' ') === 'Nc3 Nc6',
    inner.map((move) => move.san).join(' '),
  );
}


const glued = expectOk(
  'вариации с аннотациями',
  '1. e4 { [%clk 0:03:00] } e5 (1...c5 2.Nf3 { [%eval -0.2] } Nc6 $2) 2. Nf3',
);
if (glued.ok) {
  check('вариации с аннотациями: главная линия', sansOf(glued) === 'e4 e5 Nf3', sansOf(glued));
  check(
    'вариации с аннотациями: ветка',
    glued.value.nodes[1]?.variations[0]?.map((move) => move.san).join(' ') === 'c5 Nf3 Nc6',
    glued.value.nodes[1]?.variations[0]?.map((move) => move.san).join(' '),
  );
}


const brokenBranch = expectOk('битая вариация', '1. e4 e5 (1... c5 2. Nf3 Nf3) 2. Nf3 Nc6');
if (brokenBranch.ok) {
  check(
    'битая вариация: главная линия цела',
    sansOf(brokenBranch) === 'e4 e5 Nf3 Nc6',
    sansOf(brokenBranch),
  );
  check(
    'битая вариация: ветка отброшена',
    brokenBranch.value.droppedVariations === 1,
    String(brokenBranch.value.droppedVariations),
  );
  check('битая вариация: ветки нет', (brokenBranch.value.nodes[1]?.variations.length ?? -1) === 0);
}


const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';
const multiResult = expectOk('мульти-партии', multi);
if (multiResult.ok) {
  check('мульти-партии: две', multiResult.value.games === 2, String(multiResult.value.games));
  check('мульти-партии: первая линия', sansOf(multiResult) === 'e4 e5 Nf3', sansOf(multiResult));
}
check(
  'splitPgnGames: 2 блока',
  splitPgnGames(multi).length === 2,
  String(splitPgnGames(multi).length),
);


const fromFen = '[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]\n[SetUp "1"]\n\n17. Rh8+ Kf7';
const fenResult = expectOk('партия из позиции', fromFen);
if (fenResult.ok) {
  check(
    'из позиции: старт из заголовка',
    fenResult.value.startFen === '4k3/8/8/8/8/8/8/4K2R w K - 0 1',
    fenResult.value.startFen,
  );
  check('из позиции: 2 полухода', sansOf(fenResult) === 'Rh8+ Kf7', sansOf(fenResult));
}


expectError('пустой текст', '   ', 'empty');
expectError('битый ход', '1. e4 e5 2. Nf3 Nf6 3. Nf3', 'illegalMove');


const line = treeToPgn(treeOfLine(DEFAULT_POSITION, ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']));
check('сборка: текст линии', line === '1. e4 e5 2. Nf3 Nc6 3. Bb5', line);
const roundTrip = parsePgn(line);
check(
  'сборка: round-trip',
  roundTrip.ok && sansOf(roundTrip) === 'e4 e5 Nf3 Nc6 Bb5',
  roundTrip.ok ? sansOf(roundTrip) : `ошибка ${roundTrip.error}`,
);


const blackStart = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
const blackLine = treeToPgn(treeOfLine(blackStart, ['e5', 'Nf3']));
check('сборка за чёрных: заголовок [FEN]', blackLine.startsWith('[SetUp "1"]'), blackLine);
check('сборка за чёрных: ход с многоточием', blackLine.includes('1... e5 2. Nf3'), blackLine);
const blackRoundTrip = parsePgn(blackLine);
check(
  'сборка за чёрных: round-trip',
  blackRoundTrip.ok && sansOf(blackRoundTrip) === 'e5 Nf3',
  blackRoundTrip.ok ? sansOf(blackRoundTrip) : `ошибка ${blackRoundTrip.error}`,
);


const ravText = '1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6 (2... d6 3. d4)';
const firstParsee = expectOk('round-trip RAV', ravText);
if (firstParsee.ok) {
  const firstTree = treeFromPgnNodes(firstParsee.value.startFen, firstParsee.value.nodes);
  const exported = treeToPgn(firstTree);
  const secondParse = expectOk('round-trip RAV: свой же текст', exported);
  if (secondParse.ok) {
    check(
      'round-trip RAV: структура совпала',
      JSON.stringify(structure(secondParse.value.nodes)) ===
        JSON.stringify(structure(firstParsee.value.nodes)),
      exported,
    );
    const secondTree = treeFromPgnNodes(secondParse.value.startFen, secondParse.value.nodes);
    check(
      'round-trip RAV: текст стабилен',
      treeToPgn(secondTree) === exported,
      treeToPgn(secondTree),
    );
  }
  check('round-trip RAV: заголовки не появились', !exported.startsWith('[SetUp'), exported);
}


const fenRav = expectOk(
  'RAV из позиции',
  '[FEN "4k3/8/8/8/8/8/8/4K2R w K - 0 1"]\n\n1. Rh8+ Kf7 (1... Kd7 2. Ra8) 2. Ra8',
);
if (fenRav.ok) {
  check(
    'RAV из позиции: старт из заголовка',
    fenRav.value.startFen === '4k3/8/8/8/8/8/8/4K2R w K - 0 1',
    fenRav.value.startFen,
  );
  check('RAV из позиции: главная линия', sansOf(fenRav) === 'Rh8+ Kf7 Ra8', sansOf(fenRav));
  check(
    'RAV из позиции: ветка',
    fenRav.value.nodes[1]?.variations[0]?.map((move) => move.san).join(' ') === 'Kd7 Ra8',
    fenRav.value.nodes[1]?.variations[0]?.map((move) => move.san).join(' '),
  );
  const fenTree = treeFromPgnNodes(fenRav.value.startFen, fenRav.value.nodes);
  const fenPgn = treeToPgn(fenTree);
  check('RAV из позиции: заголовки в экспорте', fenPgn.startsWith('[SetUp "1"]'), fenPgn);
  check('RAV из позиции: скобки в экспорте', fenPgn.includes('(1... Kd7'), fenPgn);
}


const linePgn = pgnFromSans(DEFAULT_POSITION, ['e4', 'e5', 'Nf3']);
check('линия из ходов: текст главной линии', linePgn.includes('1. e4 e5 2. Nf3'), linePgn);
check('линия из ходов: без заголовков для стандартного старта', !linePgn.includes('[FEN'), linePgn);
check(
  'линия из ходов: round-trip',
  sansOf(expectOk('линия из ходов', linePgn)) === 'e4 e5 Nf3',
  sansOf(expectOk('линия из ходов', linePgn)),
);
check(
  'линия из ходов: пустой список — пустой текст',
  pgnFromSans(DEFAULT_POSITION, []).trim() === '',
);
check(
  'линия из ходов: нелегальный ход обрывает линию',
  sansOf(
    expectOk('линия из ходов с обрывом', pgnFromSans(DEFAULT_POSITION, ['e4', 'e4', 'Nf3'])),
  ) === 'e4',
);
check(
  'линия из ходов: нестандартный старт с заголовками',
  pgnFromSans('8/8/8/8/8/8/4K3/7k w - - 0 1', ['Kd2']).startsWith('[SetUp "1"]'),
);
check(
  'линия из ходов: битый стартовый FEN не роняет',
  pgnFromSans('не fen', ['e4']) === '',
  pgnFromSans('не fen', ['e4']),
);

if (failed === 0) {
  console.log('PGN: все проверки пройдены');
} else {
  console.log(`PGN: провалено проверок — ${failed}`);
  process.exitCode = 1;
}
