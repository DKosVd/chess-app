import { DEFAULT_POSITION } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { ROOT_NODE_ID, mainlineEndId, mainlineSans, pathSans } from '@/lib/move-tree';
import { compressLine } from '@/lib/share-link';
import {
  ANALYSIS_LINE_COLORS,
  ANALYSIS_START_FEN,
  analysisLineColor,
  analysisTargetHref,
  fenHref,
  hasShareParams,
  ORIENTATION_QUERY_PARAM,
  pgnHref,
  readFenParam,
  readInitialPosition,
  readOrientationParam,
  readPgnParam,
} from '@/features/analysis/constants';




function searchOf(href: string): string {
  const [, query = ''] = href.split('?');
  return query ? `?${query}` : '';
}

describe('Параметры ссылки', () => {
  it('читает значение, пустое и отсутствующее — null', () => {
    
    expect(readFenParam('?fen=8/8/8/8/8/8/8/8 w - - 0 1')).toBe('8/8/8/8/8/8/8/8 w - - 0 1');
    expect(readFenParam('?other=1')).toBeNull();
    expect(readPgnParam('?pgn=1.%20e4')).toBe('1. e4');
    expect(readPgnParam('   ')).toBeNull();
    expect(readFenParam('?fen=%20%20')).toBeNull();
  });

  it('собирает ссылку на позицию и на линию', () => {
    
    const fenLink = fenHref('8/8/8/8/8/8/8/8 w - - 0 1');
    const pgnLink = pgnHref('1. e4 e5');

    
    expect(fenLink).toContain('fen=8%2F8%2F8%2F8%2F8%2F8%2F8%2F8+w+-+-+0+1');
    expect(pgnLink).toContain(`pgn=${compressLine('1. e4 e5')}`);
  });

  it('параметры разбора отличаются от любых других', () => {
    
    expect(hasShareParams('?fen=x')).toBe(true);
    expect(hasShareParams('?pgn=x')).toBe(true);
    expect(hasShareParams('?date=2026-09-01')).toBe(false);
    expect(hasShareParams('')).toBe(false);
  });
});

describe('Ссылка «Анализировать»', () => {
  const FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';

  it('несёт линию, показанную позицию и сторону задачи', () => {
    
    const params = new URLSearchParams(
      searchOf(analysisTargetHref({ fen: FEN, pgn: '1. e4 e5', orientation: 'black' })),
    );

    
    expect(params.get('pgn')).toBe(compressLine('1. e4 e5'));
    expect(params.get('fen')).toBe(FEN);
    expect(params.get('orientation')).toBe('black');
  });

  it('без линии несёт только позицию — как у пазла с дампом ходов', () => {
    
    const params = new URLSearchParams(searchOf(analysisTargetHref({ fen: FEN })));

    
    expect(params.has('pgn')).toBe(false);
    expect(params.get('fen')).toBe(FEN);
    expect(params.get('orientation')).toBe('white');
  });

  it('сторону без подсказки берёт из позиции: ход чёрных — чёрные снизу', () => {
    
    const blackToMove = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 2';

    
    const params = new URLSearchParams(searchOf(analysisTargetHref({ fen: blackToMove })));

    
    expect(params.get('orientation')).toBe('black');
  });

  it('сторона из ссылки читается только известная, мусор — null', () => {
    
    expect(readOrientationParam('?orientation=black')).toBe('black');
    expect(readOrientationParam('?orientation=white')).toBe('white');
    expect(readOrientationParam('?orientation=green')).toBeNull();
    expect(readOrientationParam('?pgn=x')).toBeNull();
    expect(ORIENTATION_QUERY_PARAM).toBe('orientation');
  });
});

describe('Начальное состояние разбора', () => {
  it('с линией и позицией встаёт на позицию, а не на конец линии', () => {
    
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
    const search = searchOf(analysisTargetHref({ fen, pgn: '1. e4 e5 2. Nf3' }));

    
    const initial = readInitialPosition(search);

    
    expect(pathSans(initial.tree, initial.currentId)).toEqual(['e4', 'e5']);
    expect(initial.broken).toBe(false);
  });

  it('с одной линией (без позиции) встаёт на её конец', () => {
    
    const initial = readInitialPosition(searchOf(pgnHref('1. e4 e5 2. Nf3')));

    
    expect(pathSans(initial.tree, initial.currentId)).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('позиции нет в линии — показываем конец линии, а не пустую доску', () => {
    
    const search = searchOf(
      analysisTargetHref({ fen: '8/8/8/8/8/8/8/K6k w - - 0 1', pgn: '1. e4 e5 2. Nf3' }),
    );

    
    const initial = readInitialPosition(search);

    
    expect(pathSans(initial.tree, initial.currentId)).toEqual(['e4', 'e5', 'Nf3']);
  });

  it('битая линия не ломает разбор: остаётся позиция из ссылки', () => {
    
    const fen = '8/8/8/8/8/8/8/K6k w - - 0 1';
    const search = `?pgn=${encodeURIComponent('это не pgn')}&fen=${encodeURIComponent(fen)}`;

    
    const initial = readInitialPosition(search);

    
    expect(initial.tree.nodes.get(ROOT_NODE_ID)?.after).toBe(fen);
    expect(initial.currentId).toBe(ROOT_NODE_ID);
    expect(initial.broken).toBe(true);
  });

  it('без параметров показывает стартовую позицию', () => {
    
    const initial = readInitialPosition('');

    
    expect(initial.tree.rootFen).toBe(ANALYSIS_START_FEN);
    expect(initial.tree.nodes.size).toBe(1);
    expect(initial.currentId).toBe(ROOT_NODE_ID);
  });

  it('сжатая ссылка разворачивается в линию, вид — на её конце', () => {
    
    const initial = readInitialPosition(searchOf(pgnHref('1. e4 e5 2. Nf3')));

    
    expect(mainlineSans(initial.tree).join(' ')).toBe('e4 e5 Nf3');
    expect(initial.currentId).toBe(mainlineEndId(initial.tree, ROOT_NODE_ID));
  });

  it('открытый PGN в параметре читается как есть — старые ссылки живут', () => {
    
    const initial = readInitialPosition('?pgn=1.%20e4%20e5');

    
    expect(mainlineSans(initial.tree).join(' ')).toBe('e4 e5');
  });

  it('битый PGN не ставит мусор на доску: откат к FEN', () => {
    
    const fen = '4k3/8/8/8/8/8/8/4K2R w K - 0 1';

    
    const initial = readInitialPosition(`${searchOf(fenHref(fen))}&pgn=1.%20Nf3%20Nf3`);

    
    expect(initial.tree.rootFen).toBe(fen);
    expect(initial.tree.nodes.size).toBe(1);
  });

  it('битый FEN откатывается к стартовой позиции', () => {
    
    const initial = readInitialPosition('?fen=%D0%BD%D0%B5%20fen');

    
    expect(initial.tree.rootFen).toBe(DEFAULT_POSITION);
    expect(initial.currentId).toBe(ROOT_NODE_ID);
  });

  it('валидный PGN приоритетнее валидного FEN', () => {
    
    const href = `${pgnHref('1. e4')}&${fenHref('8/8/8/8/8/8/8/8 w - - 0 1').split('?')[1]}`;

    
    const initial = readInitialPosition(searchOf(href));

    
    expect(mainlineSans(initial.tree).join(' ')).toBe('e4');
  });
});

describe('Цвет линии движка', () => {
  it('линии различаются цветом, у первой — цвет лучшего хода', () => {
    
    expect(analysisLineColor(1)).toBe(ANALYSIS_LINE_COLORS[0]);
    expect(analysisLineColor(5)).toBe(ANALYSIS_LINE_COLORS[4]);
    expect(analysisLineColor(6)).toBe(ANALYSIS_LINE_COLORS[0]);
  });
});
