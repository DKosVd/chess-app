import type { ArrowRole } from '@/features/board/constants';


export interface DrawnArrow {
  from: string;
  to: string;
  role: ArrowRole;
}


export function withArrow(
  arrows: readonly DrawnArrow[],
  from: string,
  to: string,
  role: ArrowRole,
): DrawnArrow[] {
  const index = arrows.findIndex((arrow) => arrow.from === from && arrow.to === to);
  if (index === -1) return [...arrows, { from, to, role }];

  const withoutPrevious = [...arrows.slice(0, index), ...arrows.slice(index + 1)];
  return arrows[index]?.role === role ? withoutPrevious : [...withoutPrevious, { from, to, role }];
}
