
import {
  SHARE_COMPRESSED_MAX_CHARS,
  SHARE_TEXT_MAX_CHARS,
  compressLine,
  decompressLine,
  linkFits,
} from '../src/lib/share-link.ts';

let failed = 0;

function check(label: string, condition: boolean, detail = ''): void {
  if (!condition) {
    console.log(`FAIL ${label}${detail ? `: ${detail}` : ''}`);
    failed += 1;
  }
}


function longLine(plies: number): string {
  const cycle = 'Nf3 Nf6 Ng1 Ng8 ';
  return cycle
    .repeat(Math.ceil(plies / 4))
    .trim()
    .slice(0, plies * 6);
}


const line = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7';
const compressed = compressLine(line);
check('сжатие: непустой результат', compressed.length > 0);
check('круг: текст возвращается', decompressLine(compressed) === line);



const search = new URLSearchParams({ pgn: compressed }).toString();
const fromUrl = new URLSearchParams(`?${search}`).get('pgn') ?? '';
check('ссылка: значение не испортилось в query', fromUrl === compressed, fromUrl.slice(0, 40));
check('ссылка: из адреса распаковывается тот же текст', decompressLine(fromUrl) === line);


check('пустая строка: без сжатия', compressLine('') === '');
check('пустое значение: null', decompressLine('') === null);
check('мусор: null', decompressLine('%%%not-lz%%%') === null);


check('открытый PGN: распаковка не выдаёт текст', decompressLine(line) === null);


const hugeButCompressible = 'a'.repeat(SHARE_TEXT_MAX_CHARS + 10_000);
const bomb = compressLine(hugeButCompressible);
check(
  'zip-бомба: сжатая строка проходит по длине',
  bomb.length <= SHARE_COMPRESSED_MAX_CHARS,
  String(bomb.length),
);
check('zip-бомба: распакованный текст не берём', decompressLine(bomb) === null);
check(
  'слишком длинная сжатая строка: не распаковываем',
  decompressLine('A'.repeat(SHARE_COMPRESSED_MAX_CHARS + 1)) === null,
);


const long = longLine(1000);
const longCompressed = compressLine(long);
check(
  'длинная линия: сжатая короче исходной',
  longCompressed.length < long.length,
  `${long.length} → ${longCompressed.length}`,
);
check(
  'длинная линия: в границах сжатой строки',
  longCompressed.length <= SHARE_COMPRESSED_MAX_CHARS,
);
check('длинная линия: распаковывается полностью', decompressLine(longCompressed) === long);


const normalAnalysis = `${long}\n\n${longLine(400)}`;
check(
  'обычный разбор: в пределах границы текста',
  normalAnalysis.length < SHARE_TEXT_MAX_CHARS,
  String(normalAnalysis.length),
);
check(
  'обычный разбор: круг проходит',
  decompressLine(compressLine(normalAnalysis)) === normalAnalysis,
);


check('кнопка ссылки: обычный разбор влезает', linkFits(normalAnalysis));
check('кнопка ссылки: пустая линия влезает', linkFits(''));
check('кнопка ссылки: гигантский разбор не влезает', !linkFits('Nf3 Nf6 Ng1 Ng8 '.repeat(25_000)));
check(
  'кнопка ссылки: порог совпадает с границей сжатой строки',
  compressLine(long).length <= SHARE_COMPRESSED_MAX_CHARS === linkFits(long),
);

if (failed === 0) {
  console.log('Ссылка разбора: все проверки пройдены');
} else {
  console.log(`Ссылка разбора: провалено проверок — ${failed}`);
  process.exitCode = 1;
}
