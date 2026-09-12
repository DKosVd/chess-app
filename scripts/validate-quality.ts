
import { moveQualityFromPair } from '../src/lib/eval-score.ts';
import { MOVE_QUALITY_BANDS } from '../src/lib/move-quality.ts';
import type { EngineEval, EngineScore } from '../src/features/engine/engine-client.ts';

let failed = 0;

function check(label: string, condition: boolean, detail = ''): void {
  if (!condition) {
    console.log(`FAIL ${label}${detail ? `: ${detail}` : ''}`);
    failed += 1;
  }
}


function evaluation(score: EngineScore | null, complete = true): EngineEval {
  return { score, depth: 20, pv: [], lines: [], complete };
}


function bandAfterLoss(lossCp: number) {
  return moveQualityFromPair(
    evaluation({ kind: 'cp', value: 30 }),
    evaluation({ kind: 'cp', value: lossCp - 30 }),
  );
}


check('потеря 0 → best', bandAfterLoss(0)?.id === 'best', String(bandAfterLoss(0)?.id));


check('потеря 1 → excellent', bandAfterLoss(1)?.id === 'excellent', String(bandAfterLoss(1)?.id));
check('потеря 20 → good', bandAfterLoss(20)?.id === 'good', String(bandAfterLoss(20)?.id));
check(
  'потеря 40 → inaccuracy',
  bandAfterLoss(40)?.id === 'inaccuracy',
  String(bandAfterLoss(40)?.id),
);
check('потеря 120 → mistake', bandAfterLoss(120)?.id === 'mistake', String(bandAfterLoss(120)?.id));
check('потеря 300 → blunder', bandAfterLoss(300)?.id === 'blunder', String(bandAfterLoss(300)?.id));


const better = moveQualityFromPair(
  evaluation({ kind: 'cp', value: -50 }),
  evaluation({ kind: 'cp', value: -80 }),
);
check('ход лучше эталона → best', better?.id === 'best', String(better?.id));


const lostMate = moveQualityFromPair(
  evaluation({ kind: 'mate', value: 3 }),
  evaluation({ kind: 'mate', value: 4 }),
);
check('просроченный мат → blunder', lostMate?.id === 'blunder', String(lostMate?.id));


const foundMate = moveQualityFromPair(
  evaluation({ kind: 'cp', value: 200 }),
  evaluation({ kind: 'mate', value: -2 }),
);
check('найденный мат → best', foundMate?.id === 'best', String(foundMate?.id));


check(
  'неполный поиск → null',
  moveQualityFromPair(
    evaluation({ kind: 'cp', value: 30 }, false),
    evaluation({ kind: 'cp', value: 30 }),
  ) === null,
);
check(
  'оценки нет → null',
  moveQualityFromPair(evaluation(null), evaluation({ kind: 'cp', value: 30 })) === null,
);
check('пары нет → null', moveQualityFromPair(undefined, undefined) === null);


check('тон 40 cp → warning', bandAfterLoss(40)?.tone === 'warning');
check('тон 120 cp → danger', bandAfterLoss(120)?.tone === 'danger');
check(
  'лестница — единый источник границ',
  MOVE_QUALITY_BANDS.length === 6 && MOVE_QUALITY_BANDS[0].maxLossCp === 0,
);

if (failed === 0) {
  console.log('Качество хода: все проверки пройдены');
} else {
  console.log(`Провалено проверок: ${failed}`);
  process.exit(1);
}
