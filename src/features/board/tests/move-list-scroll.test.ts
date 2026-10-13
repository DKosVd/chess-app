import { describe, expect, it } from 'vitest';
import { scrollTopForItem, type ScrollBox } from '@/features/board/utils/move-list-scroll';




function box(over: Partial<ScrollBox> = {}): ScrollBox {
  return { top: 200, bottom: 300, scrollTop: 100, scrollHeight: 500, clientHeight: 100, ...over };
}

describe('Прокрутка списка ходов', () => {
  it('ход уже виден — прокрутка не меняется', () => {
    
    expect(scrollTopForItem(box(), { top: 220, bottom: 260 })).toBeNull();
  });

  it('ход выше края — список подтягивает его к верху', () => {
    
    const result = scrollTopForItem(box(), { top: 180, bottom: 210 });

    
    expect(result).toBe(80);
  });

  it('ход ниже края — список подтягивает его к низу', () => {
    
    const result = scrollTopForItem(box(), { top: 290, bottom: 330 });

    
    expect(result).toBe(130);
  });

  it('в начало списка прокрутка ниже нуля не уходит', () => {
    
    const result = scrollTopForItem(box({ scrollTop: 0 }), { top: 150, bottom: 190 });

    
    expect(result).toBe(0);
  });

  it('в конец списка прокрутка выше предела не уходит', () => {
    
    const result = scrollTopForItem(box({ scrollTop: 380 }), { top: 590, bottom: 620 });

    
    expect(result).toBe(400);
  });

  it('список без своей прокрутки страницу не трогает', () => {
    
    const result = scrollTopForItem(box({ scrollTop: 0, scrollHeight: 100, clientHeight: 100 }), {
      top: 350,
      bottom: 400,
    });

    
    expect(result).toBeNull();
  });
});
