import { describe, expect, it } from 'vitest';
import {
  SHARE_COMPRESSED_MAX_CHARS,
  SHARE_TEXT_MAX_CHARS,
  compressLine,
  decompressLine,
  linkFits,
} from './share-link';



const LINE = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7';


function longLine(plies: number): string {
  const cycle = 'Nf3 Nf6 Ng1 Ng8 ';
  return cycle
    .repeat(Math.ceil(plies / 4))
    .trim()
    .slice(0, plies * 6);
}

describe('Ссылка разбора: круг сжатия', () => {
  it('текст разбора возвращается из сжатого значения', () => {
    
    const compressed = compressLine(LINE);

    
    expect(compressed.length).toBeGreaterThan(0);
    expect(decompressLine(compressed)).toBe(LINE);
  });

  it('значение не портится в адресной строке', () => {
    
    const search = new URLSearchParams({ pgn: compressLine(LINE) }).toString();

    
    const fromUrl = new URLSearchParams(`?${search}`).get('pgn') ?? '';

    
    expect(fromUrl).toBe(compressLine(LINE));
    expect(decompressLine(fromUrl)).toBe(LINE);
  });

  it('реальная длинная линия сжимается и распаковывается целиком', () => {
    
    const long = longLine(1000);

    
    const compressed = compressLine(long);

    
    expect(compressed.length).toBeLessThan(long.length);
    expect(compressed.length).toBeLessThanOrEqual(SHARE_COMPRESSED_MAX_CHARS);
    expect(decompressLine(compressed)).toBe(long);
  });
});

describe('Ссылка разбора: что не является сжатой ссылкой', () => {
  it('пустое значение сжимается в пустоту', () => {
    
    expect(compressLine('')).toBe('');
    expect(decompressLine('')).toBeNull();
  });

  it.each([['%%%not-lz%%%'], ['Nf3 Nf6'], ['A'.repeat(SHARE_COMPRESSED_MAX_CHARS + 1)]])(
    'на мусор и чужие строки отвечает отказом: %s',
    (value) => {
      
      expect(decompressLine(value)).toBeNull();
    },
  );
});

describe('Ссылка разбора: границы входа', () => {
  it('zip-бомба не распаковывается', () => {
    
    const bomb = compressLine('a'.repeat(SHARE_TEXT_MAX_CHARS + 10_000));

    
    expect(bomb.length).toBeLessThanOrEqual(SHARE_COMPRESSED_MAX_CHARS);
    expect(decompressLine(bomb)).toBeNull();
  });

  it('нормальный разбор в границы влезает', () => {
    
    const analysis = `${longLine(1000)}\n\n${longLine(400)}`;

    
    expect(analysis.length).toBeLessThan(SHARE_TEXT_MAX_CHARS);
    expect(decompressLine(compressLine(analysis))).toBe(analysis);
  });
});

describe('Ссылка разбора: кнопка «Скопировать ссылку»', () => {
  it('обычный и пустой разбор влезают', () => {
    
    expect(linkFits(`${longLine(1000)}\n\n${longLine(400)}`)).toBe(true);
    expect(linkFits('')).toBe(true);
  });

  it('гигантский разбор не влезает', () => {
    
    expect(linkFits('Nf3 Nf6 Ng1 Ng8 '.repeat(25_000))).toBe(false);
  });

  it('порог совпадает с границей сжатой строки', () => {
    
    const long = longLine(1000);

    
    expect(linkFits(long)).toBe(compressLine(long).length <= SHARE_COMPRESSED_MAX_CHARS);
  });
});
