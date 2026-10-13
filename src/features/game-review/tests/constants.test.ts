import { describe, expect, it } from 'vitest';
import { ROUTES } from '@/routes';
import { gameReviewHref, gameReviewLink } from '@/features/game-review/constants';



describe('Ссылки «Оценки игры»', () => {
  it('партия едет сжатой в том же параметре, что у разбора', () => {
    
    const href = gameReviewHref('1. e4 e5');

    
    expect(href.startsWith(`${ROUTES.gameReview}?pgn=`)).toBe(true);
    expect(href).not.toContain('1. e4 e5');
  });

  it('переход есть, когда партия влезает в адрес', () => {
    expect(gameReviewLink('1. e4 e5')).toBe(gameReviewHref('1. e4 e5'));
  });

  it('перехода нет на пустой партии: оценивать нечего', () => {
    expect(gameReviewLink('')).toBeNull();
  });

  it('перехода нет, когда разбор не влезает в адрес', () => {
    
    const long = 'Nf3 Nf6 Ng1 Ng8 '.repeat(25_000);

    
    expect(gameReviewLink(long)).toBeNull();
  });
});
