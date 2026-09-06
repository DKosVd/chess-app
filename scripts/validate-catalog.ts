
import { Chess } from 'chess.js';
import { COURSE_PAGES } from '../src/mocks/data/catalog.ts';

let failed = 0;

for (const course of COURSE_PAGES) {
  for (const chapter of course.chapters) {
    for (const v of chapter.variations) {
      let chess: Chess;
      try {
        chess = new Chess(v.fen);
      } catch {
        console.log(`FAIL fen ${course.id} / ${v.id}: невалидный FEN "${v.fen}"`);
        failed += 1;
        continue;
      }
      const keyColors = new Set<string>();
      let ok = true;
      for (let i = 0; i < v.moves.length; i += 1) {
        const m = v.moves[i];
        let move;
        try {
          move = chess.move(m.uci);
        } catch {
          move = null;
        }
        if (!move) {
          console.log(
            `FAIL ${course.id} / ${v.id}: ход #${i + 1} ${m.san} (${m.uci}) неприменим после "${chess.fen()}"`,
          );
          ok = false;
          failed += 1;
          break;
        }
        if (move.san !== m.san) {
          console.log(
            `FAIL ${course.id} / ${v.id}: ход #${i + 1} SAN "${move.san}" != заявленный "${m.san}" (${m.uci})`,
          );
          ok = false;
          failed += 1;
          break;
        }
        if (m.key) keyColors.add(move.color);
      }
      if (ok && keyColors.size > 1) {
        console.log(
          `FAIL ${course.id} / ${v.id}: key-ходы разных цветов (${[...keyColors].join(',')})`,
        );
        failed += 1;
      }
      if (ok) {
        console.log(
          `ok   ${course.id} / ${v.id}: ${v.moves.length} ходов, fen ${v.fen.slice(0, 20)}…`,
        );
      }
    }
  }
}

console.log(failed === 0 ? 'ALL OK' : `FAILED: ${failed}`);
process.exit(failed === 0 ? 0 : 1);
