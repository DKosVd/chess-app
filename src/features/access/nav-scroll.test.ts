import { describe, expect, it } from 'vitest';
import { centeredScrollLeft } from './nav-scroll';


const base = { navLeft: 0, navWidth: 300, navScrollLeft: 0, itemWidth: 100 };

describe('centeredScrollLeft', () => {
  it('центрирует пункт, который правее видимой части', () => {
    expect(centeredScrollLeft({ ...base, itemLeft: 250 })).toBe(150);
  });

  it('не уезжает в минус для пунктов у левого края', () => {
    expect(centeredScrollLeft({ ...base, itemLeft: 10 })).toBe(0);
  });

  it('учитывает текущую прокрутку полосы', () => {
    expect(centeredScrollLeft({ ...base, navScrollLeft: 100, itemLeft: 300 })).toBe(300);
  });

  it('считает от левого края полосы, а не вьюпорта', () => {
    expect(centeredScrollLeft({ ...base, navLeft: 16, itemLeft: 266 })).toBe(150);
  });
});
