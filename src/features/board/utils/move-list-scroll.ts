


export interface ScrollBox {
  
  top: number;
  
  bottom: number;
  
  scrollTop: number;
  
  scrollHeight: number;
  
  clientHeight: number;
}


export interface ScrollItem {
  top: number;
  bottom: number;
}


export function scrollTopForItem(box: ScrollBox, item: ScrollItem): number | null {
  const limit = Math.max(0, box.scrollHeight - box.clientHeight);
  if (limit === 0) return null;

  let next: number | null = null;
  if (item.top < box.top) next = box.scrollTop - (box.top - item.top);
  else if (item.bottom > box.bottom) next = box.scrollTop + (item.bottom - box.bottom);

  if (next === null) return null;
  return Math.min(Math.max(next, 0), limit);
}
