import { describe, expect, it } from 'vitest';
import { DEFAULT_POSITION } from 'chess.js';
import { START_SETUP, fenOfSetup } from '@/lib/board-setup';
import { ROUTES } from '@/routes';
import { editorHref, readSetupParam } from '@/features/editor/utils/editor-link';


describe('Ссылка редактора', () => {
  it('читает расстановку из ?fen=', () => {
    
    const fen = '8/8/8/8/8/8/8/8 b Kq e3 0 1';

    
    const link = readSetupParam(`?fen=${encodeURIComponent(fen)}`);

    
    if (link.kind !== 'setup') throw new Error('расстановка не прочитана');
    expect(fenOfSetup(link.setup)).toBe(fen);
  });

  it('без параметра — «ничего», с битым — «битый»: это разные исходы', () => {
    expect(readSetupParam('')).toEqual({ kind: 'none' });
    expect(readSetupParam('?pgn=1.%20e4')).toEqual({ kind: 'none' });
    
    expect(readSetupParam('?fen=ерунда')).toEqual({ kind: 'broken' });
  });

  it('собранная ссылка читается обратно тем же кодом', () => {
    
    const href = editorHref(fenOfSetup(START_SETUP));
    const link = readSetupParam(href.slice(ROUTES.editor.length));

    
    expect(href.startsWith(`${ROUTES.editor}?fen=`)).toBe(true);
    if (link.kind !== 'setup') throw new Error('ссылка не прочитана');
    expect(fenOfSetup(link.setup)).toBe(DEFAULT_POSITION);
  });
});
