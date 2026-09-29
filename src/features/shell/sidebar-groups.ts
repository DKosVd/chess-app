


export type ChosenGroup = { id: string | null } | null;


export function nextOpenGroup(current: string | null, pressed: string): string | null {
  return current === pressed ? null : pressed;
}


export function isGroupOpen(chosen: ChosenGroup, id: string, routeInside: boolean): boolean {
  if (chosen === null) return routeInside;
  return chosen.id === id;
}
