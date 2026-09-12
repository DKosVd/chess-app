
import { DEFAULT_POSITION } from 'chess.js';
import { lineToPgn, parsePgn, splitPgnGames } from '../src/lib/pgn.ts';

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


const simple = expectOk('простая партия', '1. e4 e5 2. Nf3 Nc6 3. Bb5');
if (simple.ok) {
  check(
    'простая: старт стандартный',
    simple.value.startFen === DEFAULT_POSITION,
    simple.value.startFen,
  );
  check('простая: 5 полуходов', simple.value.moves.length === 5, String(simple.value.moves.length));
  check(
    'простая: SAN главной линии',
    simple.value.sans.join(' ') === 'e4 e5 Nf3 Nc6 Bb5',
    simple.value.sans.join(' '),
  );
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
    annotated.value.moves.length === 4,
    String(annotated.value.moves.length),
  );
}


const rav = expectOk('вариации', '1. e4 e5 (1... c5 2. Nf3) 2. Nf3 Nc6');
if (rav.ok) {
  check('вариации: отмечены', rav.value.hasVariations);
  check(
    'вариации: главная линия',
    rav.value.sans.join(' ') === 'e4 e5 Nf3 Nc6',
    rav.value.sans.join(' '),
  );
}


const multi = '1. e4 e5 2. Nf3\n\n[Event "second"]\n\n1. d4 d5 2. c4';
const multiResult = expectOk('мульти-партии', multi);
if (multiResult.ok) {
  check('мульти-партии: две', multiResult.value.games === 2, String(multiResult.value.games));
  check(
    'мульти-партии: первая линия',
    multiResult.value.sans.join(' ') === 'e4 e5 Nf3',
    multiResult.value.sans.join(' '),
  );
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
  check(
    'из позиции: 2 полухода',
    fenResult.value.sans.join(' ') === 'Rh8+ Kf7',
    fenResult.value.sans.join(' '),
  );
}


expectError('пустой текст', '   ', 'empty');
expectError('битый ход', '1. e4 e5 2. Nf3 Nf6 3. Nf3', 'illegalMove');


const line = lineToPgn(DEFAULT_POSITION, ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5']);
check('сборка: текст линии', line === '1. e4 e5 2. Nf3 Nc6 3. Bb5', line);
const roundTrip = parsePgn(line);
check(
  'сборка: round-trip',
  roundTrip.ok && roundTrip.value.sans.join(' ') === 'e4 e5 Nf3 Nc6 Bb5',
  roundTrip.ok ? roundTrip.value.sans.join(' ') : `ошибка ${roundTrip.error}`,
);


const blackLine = lineToPgn('rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', [
  'e5',
  'Nf3',
]);
check('сборка за чёрных: заголовок [FEN]', blackLine.startsWith('[SetUp "1"]'), blackLine);
check('сборка за чёрных: ход с многоточием', blackLine.includes('1... e5 2. Nf3'), blackLine);
const blackRoundTrip = parsePgn(blackLine);
check(
  'сборка за чёрных: round-trip',
  blackRoundTrip.ok && blackRoundTrip.value.sans.join(' ') === 'e5 Nf3',
  blackRoundTrip.ok ? blackRoundTrip.value.sans.join(' ') : `ошибка ${blackRoundTrip.error}`,
);

if (failed === 0) {
  console.log('PGN: все проверки пройдены');
} else {
  console.log(`PGN: провалено проверок — ${failed}`);
  process.exitCode = 1;
}
