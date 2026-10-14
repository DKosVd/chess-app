import type { DrillGame } from '@/api/drills';
import { STR } from '@/ui/strings';




function playerLine(name?: string | null, elo?: number | null): string | null {
  if (!name && elo == null) return null;
  if (!name) return String(elo);
  return elo == null ? name : `${name} (${elo})`;
}


function eventLine(game: DrillGame): string | null {
  const date = game.playedOn?.slice(0, 10).split('-').reverse().join('.');
  const parts = [game.event, game.site, date].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : null;
}


function openingLine(game: DrillGame): string | null {
  const name = [game.opening, game.eco ? `(${game.eco})` : null].filter(Boolean).join(' ');
  return name.length > 0 ? name : null;
}


function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-0.5">
      <dt className="text-[12px] leading-snug text-ink-3 lg:leading-none">{label}</dt>
      <dd className="text-sm leading-snug font-medium break-words text-ink">{value}</dd>
    </div>
  );
}


export function GameMeta({ game }: { game: DrillGame }) {
  const white = playerLine(game.white, game.whiteElo);
  const black = playerLine(game.black, game.blackElo);
  const event = eventLine(game);
  const opening = openingLine(game);

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 lg:flex lg:flex-col lg:gap-2.5">
      {white ? <MetaRow label={STR.drills.gameWhite} value={white} /> : null}
      {black ? <MetaRow label={STR.drills.gameBlack} value={black} /> : null}
      {event ? <MetaRow label={STR.drills.gameEvent} value={event} /> : null}
      {opening ? <MetaRow label={STR.drills.gameOpening} value={opening} /> : null}
    </dl>
  );
}
