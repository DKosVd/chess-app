import type { DrillColor, DrillGame } from '@/api/drills';




function sameName(left: string | null | undefined, right: string): boolean {
  return (left ?? '').trim().toLowerCase() === right.trim().toLowerCase();
}


export function sideOfPlayer(
  game: DrillGame | null | undefined,
  player: string,
): DrillColor | null {
  if (!game || !player.trim()) return null;
  if (sameName(game.white, player)) return 'w';
  if (sameName(game.black, player)) return 'b';
  return null;
}


export function guessSide(
  item: {
    colorToMove?: 'w' | 'b' | null;
    startPly?: number | null;
    game?: DrillGame | null;
  },
  filter: { player?: string | null; color?: DrillColor | null } = {},
): DrillColor {
  const player = filter.player?.trim();
  if (player) {
    const named = sideOfPlayer(item.game, player);
    if (named) return named;
    
    
    if (filter.color === 'w' || filter.color === 'b') return filter.color;
  }
  if (item.colorToMove === 'w' || item.colorToMove === 'b') return item.colorToMove;
  return (item.startPly ?? 0) % 2 === 0 ? 'w' : 'b';
}
