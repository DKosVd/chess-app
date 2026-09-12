
import {
  applyUciInfo,
  clampLimit,
  clampMultiPv,
  createUciLines,
  goCommand,
  parseInfoLine,
  positionCommand,
  safetyTimeoutMs,
  setOptionCommand,
  uciLinesToEval,
  UCI_DEPTH_TIMEOUT_MS,
  UCI_LIMIT_GRACE_MS,
  UCI_MAX_DEPTH,
  UCI_MAX_MULTIPV,
  UCI_MIN_MOVETIME_MS,
} from '../src/features/engine/uci.ts';

let failed = 0;

function check(label: string, condition: boolean, detail = ''): void {
  if (!condition) {
    console.log(`FAIL ${label}${detail ? `: ${detail}` : ''}`);
    failed += 1;
  }
}


check(
  'info string отброшена',
  parseInfoLine('info string NNUE evaluation using nn-5af11540bbfe.nnue') === null,
);
check('info currmove отброшена', parseInfoLine('info currmove e2e4 currmovenumber 1') === null);


const plain = parseInfoLine(
  'info depth 12 seldepth 18 score cp 31 nodes 1234 nps 50000 pv e2e4 e7e5 g1f3',
);
check('строка разобрана', plain !== null);
if (plain) {
  check('глубина разобрана', plain.depth === 12, String(plain.depth));
  check('multipv по умолчанию 1', plain.multipv === 1, String(plain.multipv));
  check('cp-оценка разобрана', plain.score?.kind === 'cp' && plain.score.value === 31);
  check('линия разобрана', plain.pv.join(' ') === 'e2e4 e7e5 g1f3', plain.pv.join(' '));
}


const collected = createUciLines();
for (const line of [
  'info depth 12 seldepth 20 multipv 1 score cp 31 nodes 1000 pv e2e4 e7e5',
  'info depth 12 seldepth 20 multipv 2 score cp -12 nodes 900 pv d2d4 d7d5',
  'info depth 12 seldepth 20 multipv 3 score mate 3 nodes 800 pv g1f3 g8f6',
  'info depth 13 seldepth 22 multipv 1 score cp 40 nodes 2000 pv e2e4 e7e5 g1f3',
  'info depth 11 seldepth 18 multipv 1 score cp 5 nodes 500 pv a2a3',
]) {
  const info = parseInfoLine(line);
  if (info) applyUciInfo(collected, info);
}
const evaluation = uciLinesToEval(collected, true);

check('глубина — максимальная', evaluation.depth === 13, String(evaluation.depth));
check(
  'линии отсортированы по номеру',
  evaluation.lines.map((line) => line.multipv).join(',') === '1,2,3',
  evaluation.lines.map((line) => line.multipv).join(','),
);
check(
  'старый результат не перетёр глубокий',
  evaluation.pv.join(' ') === 'e2e4 e7e5 g1f3',
  evaluation.pv.join(' '),
);
check(
  'оценка лучшей линии — cp 40',
  evaluation.score?.kind === 'cp' && evaluation.score.value === 40,
  JSON.stringify(evaluation.score),
);
check(
  'мат во втором варианте',
  evaluation.lines[2]?.score?.kind === 'mate' && evaluation.lines[2].score.value === 3,
  JSON.stringify(evaluation.lines[2]?.score),
);
check('complete прокинут', evaluation.complete === true);


check('setoption MultiPV', setOptionCommand('MultiPV', 3) === 'setoption name MultiPV value 3');
check(
  'setoption с пробелом в имени',
  setOptionCommand('Skill Level', 20) === 'setoption name Skill Level value 20',
);
check('go depth', goCommand({ depth: 18 }) === 'go depth 18', goCommand({ depth: 18 }));
check('go movetime', goCommand({ movetime: 30000 }) === 'go movetime 30000');


const clampedDepth = clampLimit({ depth: 99 }) as { depth: number };
check('глубина в потолке', clampedDepth.depth === UCI_MAX_DEPTH, String(clampedDepth.depth));
const clampedLow = clampLimit({ depth: 0 }) as { depth: number };
check('глубина снизу 1', clampedLow.depth === 1, String(clampedLow.depth));
const clampedTime = clampLimit({ movetime: 0 }) as { movetime: number };
check('movetime снизу', clampedTime.movetime === UCI_MIN_MOVETIME_MS, String(clampedTime.movetime));
check('MultiPV в потолке', clampMultiPv(9) === UCI_MAX_MULTIPV, String(clampMultiPv(9)));
check('MultiPV снизу 1', clampMultiPv(0) === 1, String(clampMultiPv(0)));


check(
  'страховка movetime',
  safetyTimeoutMs({ movetime: 30000 }) === 30000 + UCI_LIMIT_GRACE_MS,
  String(safetyTimeoutMs({ movetime: 30000 })),
);
check(
  'страховка глубины',
  safetyTimeoutMs({ depth: 18 }) === UCI_DEPTH_TIMEOUT_MS,
  String(safetyTimeoutMs({ depth: 18 })),
);


const injectedOption = setOptionCommand('Hash', '16\nquit');
check(
  'setoption: перевод строки схлопнут',
  injectedOption === 'setoption name Hash value 16 quit' && !injectedOption.includes('\n'),
  JSON.stringify(injectedOption),
);
const injectedName = setOptionCommand('MultiPV\nquit', 3);
check(
  'setoption: имя в одну строку',
  injectedName === 'setoption name MultiPV quit value 3' && !injectedName.includes('\n'),
  JSON.stringify(injectedName),
);
const injectedFen = positionCommand(
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1\nquit',
);
check(
  'position: перевод строки схлопнут',
  injectedFen === 'position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 quit',
  JSON.stringify(injectedFen),
);

if (failed === 0) {
  console.log('Движок (UCI): все проверки пройдены');
} else {
  console.log(`Движок (UCI): провалено проверок — ${failed}`);
  process.exitCode = 1;
}
