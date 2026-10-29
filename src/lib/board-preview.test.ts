import { describe, expect, it } from 'vitest';
import { boardPreviewUrl } from '@/lib/board-preview';


const FEN = '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1';
const SERVER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"></svg>';

describe('Превью позиции: SVG сервера или сборка из FEN', () => {
  it('готовый boardSvg сервера — первый выбор', () => {
    
    const url = boardPreviewUrl(SERVER_SVG, FEN, 240);

    
    expect(url).toContain(encodeURIComponent(SERVER_SVG));
  });

  it('превью не пришло — рисуем ту же позицию из fen', () => {
    
    const url = boardPreviewUrl(null, FEN, 240);

    
    expect(url).toMatch(/^data:image\/svg\+xml;charset=utf-8,%3Csvg/i);
    expect(url).not.toContain(encodeURIComponent(SERVER_SVG));
  });

  it('строку, которая не SVG, не подставляем — это не картинка', () => {
    
    const url = boardPreviewUrl('не svg', FEN, 240);

    
    expect(url).toMatch(/^data:image\/svg\+xml;charset=utf-8,%3Csvg/i);
  });

  it('ни SVG, ни FEN — превью нет', () => {
    expect(boardPreviewUrl(undefined, '', 240)).toBeNull();
  });
});
