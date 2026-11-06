import { BookOpen } from '@phosphor-icons/react';
import type { DrillGame } from '@/api/drills';
import { cn } from '@/lib/cn';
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


function PlayerRow({
  color,
  name,
  elo,
}: {
  color: 'white' | 'black';
  name: string;
  elo?: number | null;
}) {
  const label = color === 'white' ? STR.drills.gameWhite : STR.drills.gameBlack;
  const full = playerLine(name, elo) ?? name;
  return (
    <li
      className="flex min-w-0 items-center gap-2"
      data-player={color}
      aria-label={`${label}: ${full}`}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-3 shrink-0 rounded-full border',
          color === 'white' ? 'border-border-strong bg-white' : 'border-ink bg-ink',
        )}
      />
      <span className="min-w-0 text-sm leading-snug font-medium break-words text-ink">{name}</span>
    </li>
  );
}


export function GameMeta({ game }: { game: DrillGame }) {
  const white = playerLine(game.white, game.whiteElo);
  const black = playerLine(game.black, game.blackElo);
  const event = game.event ?? game.site;
  const eventFull = eventLine(game);
  const opening = openingLine(game);

  return (
    <div className="flex flex-col gap-2.5">
      {event ? (
        <p
          className="text-[12px] leading-snug text-ink-3"
          aria-label={`${STR.drills.gameEvent}: ${eventFull ?? event}`}
        >
          {STR.drills.gameFrom} «{event}»
        </p>
      ) : null}

      {white || black ? (
        <ul className="flex flex-col gap-1.5">
          {white ? (
            <PlayerRow color="white" name={game.white ?? white} elo={game.whiteElo} />
          ) : null}
          {black ? (
            <PlayerRow color="black" name={game.black ?? black} elo={game.blackElo} />
          ) : null}
        </ul>
      ) : null}

      {opening ? (
        <p
          className="flex items-start gap-1.5 text-[13px] leading-snug text-ink-2"
          aria-label={`${STR.drills.gameOpening}: ${opening}`}
        >
          <BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-3" />
          <span className="min-w-0 break-words">{opening}</span>
        </p>
      ) : null}
    </div>
  );
}
