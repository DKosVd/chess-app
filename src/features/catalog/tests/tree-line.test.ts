import { describe, expect, it } from 'vitest';
import { CATALOG_PGN_MAX_CHARS } from '@/features/catalog/constants';
import { treeLine } from '@/features/catalog/utils/tree-line';



const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const TACTICS_FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3';

describe('Каталог: линия просмотра из pgn', () => {
  it('ходы обеих сторон становятся узлами дерева', () => {
    
    const line = treeLine({ pgn: '1. e4 e5 2. Nf3', fen: START });

    
    expect(line?.fen).toBe(START);
    expect(line?.tree.rootChildren[0]?.uciMove).toBe('e2e4');
    expect(line?.tree.rootChildren[0]?.children?.[0]?.uciMove).toBe('e7e5');
    expect(line?.tree.rootChildren[0]?.isDecisionPoint).toBe(false);
  });

  it('старт берётся из поля `fen`, если в тексте нет тега', () => {
    
    const line = treeLine({ pgn: '1... Bc5 2. Ng5', fen: TACTICS_FEN });

    
    expect(line?.fen).toBe(TACTICS_FEN);
    expect(line?.tree.rootChildren[0]?.uciMove).toBe('f8c5');
  });

  it('тег FEN в тексте важнее поля `fen`', () => {
    
    const line = treeLine({ pgn: `[FEN "${TACTICS_FEN}"]\n\n1... Bc5`, fen: START });

    
    expect(line?.fen).toBe(TACTICS_FEN);
    expect(line?.tree.rootChildren[0]?.uciMove).toBe('f8c5');
  });

  it('саб-линия даёт боковую ветку: просмотрщику есть что показать', () => {
    
    const line = treeLine({ pgn: '1. e4 (1. d4) e5', fen: START });

    
    expect(line?.tree.rootChildren.map((node) => node.uciMove)).toEqual(['e2e4', 'd2d4']);
  });

  it('нет линии — это `null`, а не пустой просмотрщик', () => {
    
    expect(treeLine({ pgn: '', fen: START })).toBeNull();
    expect(treeLine({ pgn: '   ', fen: START })).toBeNull();
    expect(treeLine({ pgn: 'это не шахматы', fen: START })).toBeNull();
    expect(treeLine({ pgn: null, fen: START })).toBeNull();
    const huge = `1. e4 e5 ${'2. Nf3 Nc6 '.repeat(CATALOG_PGN_MAX_CHARS)}`;
    expect(huge.length).toBeGreaterThan(CATALOG_PGN_MAX_CHARS);
    expect(treeLine({ pgn: huge, fen: START })).toBeNull();
  });
});
