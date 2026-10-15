import { Link } from 'wouter';
import { Play, Swords } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingArea } from '@/components/ui/loader';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { STR } from '@/ui/strings';
import { BossPortrait } from './boss-portrait';
import { eloLabel } from '@/features/playground/utils/boss-profile';
import {
  useBossRoster,
  useResumeFight,
  type BossEntry,
  type BossTierView,
} from '@/features/playground/hooks/use-playground-hub';




function PlaygroundHeader() {
  return <PageHeader title={STR.playground.title} />;
}


function BossCard({ entry }: { entry: BossEntry }) {
  const { boss, taunt, href } = entry;
  const tauntId = `${boss.id}-taunt`;

  return (
    <li>
      <Link
        href={href}
        data-boss={boss.id}
        aria-label={[
          boss.name,
          `${STR.playground.ratingLabel} ${eloLabel(boss)}`,
          STR.playground.playCta,
        ].join(', ')}
        aria-describedby={taunt ? tauntId : undefined}
        className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-surface-2 px-4 py-3 transition-colors hover:border-border-strong hover:bg-surface-3"
      >
        <BossPortrait boss={boss} />
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:min-w-48">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-[15px] leading-tight font-semibold text-ink">{boss.name}</span>
            <span className="figure text-[13px] text-ink-2">{eloLabel(boss)}</span>
          </p>
          
          {taunt ? (
            <p id={tauntId} className="max-w-[52ch] text-[13px] text-ink-2">
              {taunt}
            </p>
          ) : null}
        </div>
        <span
          aria-hidden="true"
          className={cn(
            buttonVariants({ variant: 'secondary', size: 'sm' }),
            'pointer-events-none',
          )}
        >
          <Play aria-hidden="true" />
          {STR.playground.playCta}
        </span>
      </Link>
    </li>
  );
}


function BossList({ tiers }: { tiers: BossTierView[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.playground.ladderTitle}</CardTitle>
        <CardDescription>{STR.playground.footnote}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-5">
          {tiers.map((tier) => (
            <section key={tier.key} className="flex flex-col gap-3" data-tier={tier.key}>
              <h3 className="text-[13px] leading-tight font-semibold text-ink-2">{tier.title}</h3>
              <ul className="flex flex-col gap-3">
                {tier.entries.map((entry) => (
                  <BossCard key={entry.boss.id} entry={entry} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


function ResumeFight({
  bossName,
  moves,
  href,
  onDrop,
}: {
  bossName: string;
  
  moves: number;
  href: string;
  onDrop: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.playground.resumeTitle}</CardTitle>
        <CardDescription>
          {bossName} · {STR.playground.resumeMoves} {moves}{' '}
          {pluralForm(moves, STR.playground.moveForms)}. {STR.playground.resumeHint}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={href} className={cn(buttonVariants({ size: 'sm' }))}>
            <Swords aria-hidden="true" />
            {STR.playground.resumeCta}
          </Link>
          <Button type="button" variant="ghost" size="sm" onClick={onDrop}>
            {STR.playground.restartCta}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}


function ResumeFightBody() {
  const fight = useResumeFight();
  if (!fight) return null;

  return (
    <ResumeFight
      bossName={fight.bossName}
      moves={fight.moves}
      href={fight.href}
      onDrop={fight.drop}
    />
  );
}


function RosterError({ onRetry }: { onRetry: () => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.playground.ladderTitle}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-3">
        <p role="alert" className="text-sm text-miss-text">
          {STR.playground.rosterError}
        </p>
        <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
          {STR.common.retry}
        </Button>
      </CardContent>
    </Card>
  );
}


function RosterEmpty() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.playground.ladderTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-ink-2">{STR.playground.rosterEmpty}</p>
      </CardContent>
    </Card>
  );
}


function PlaygroundBody() {
  const roster = useBossRoster();

  return (
    <div className="flex flex-col gap-6">
      <ResumeFightBody />
      {roster.loading ? (
        <LoadingArea />
      ) : roster.error ? (
        <RosterError onRetry={roster.retry} />
      ) : roster.tiers.length === 0 ? (
        <RosterEmpty />
      ) : (
        <BossList tiers={roster.tiers} />
      )}
    </div>
  );
}


export function Playground() {
  return (
    <div className="flex flex-col gap-6 py-4 sm:py-6">
      <PlaygroundHeader />
      <PlaygroundBody />
    </div>
  );
}
