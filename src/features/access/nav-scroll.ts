


export function centeredScrollLeft(input: {
  
  navLeft: number;
  
  navWidth: number;
  
  navScrollLeft: number;
  
  itemLeft: number;
  
  itemWidth: number;
}): number {
  const offset = input.itemLeft - input.navLeft;
  const centered = input.navScrollLeft + offset - (input.navWidth - input.itemWidth) / 2;
  return Math.max(0, centered);
}


export function revealActiveNavItem(nav: HTMLElement | null): void {
  const item = nav?.querySelector<HTMLElement>('[aria-current="page"]');
  if (!nav || !item) return;
  if (nav.scrollWidth <= nav.clientWidth) return;
  const navRect = nav.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();
  nav.scrollLeft = centeredScrollLeft({
    navLeft: navRect.left,
    navWidth: nav.clientWidth,
    navScrollLeft: nav.scrollLeft,
    itemLeft: itemRect.left,
    itemWidth: itemRect.width,
  });
}
