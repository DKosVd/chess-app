import { Link } from 'wouter';
import { Play, Swords } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { BossPortrait } from './boss-portrait';
import { bossHref } from './constants';
import { usePlaygroundHub, eloLabel, type BossEntry } from './use-playground-hub';




function PlaygroundHeader() {
  return <PageHeader title={STR.playground.title} description={STR.playground.lead} />;
}


function BossCard({ entry }: { entry: BossEntry }) {
  const { boss, taunt, href } = entry;

  return (
    <li
      data-boss={boss.id}
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-2 px-4 py-3"
    >
      <BossPortrait boss={boss} />
      <div className="flex min-w-[12rem] flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[15px] leading-tight font-semibold text-ink">
            {STR.playground.bosses[boss.id].name}
          </span>
          <span className="figure text-[13px] text-ink-3" title={STR.playground.footnote}>
            {eloLabel(boss)}
          </span>
        </p>
        <p className="max-w-[52ch] text-[13px] text-ink-2">{taunt}</p>
      </div>
      <Link href={href} className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}>
        <Play aria-hidden="true" />
        {STR.playground.playCta}
      </Link>
    </li>
  );
}


function BossList({ entries }: { entries: BossEntry[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.playground.ladderTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <BossCard key={entry.boss.id} entry={entry} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}


function ResumeFight({
  bossName,
  href,
  onDrop,
}: {
  bossName: string;
  href: string;
  onDrop: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.playground.resumeTitle}</CardTitle>
        <CardDescription>
          {bossName}. {STR.playground.resumeHint}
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


function PlaygroundBody() {
  const hub = usePlaygroundHub();

  return (
    <div className="flex flex-col gap-6">
      {hub.fight && hub.fightBoss ? (
        <ResumeFight
          bossName={STR.playground.bosses[hub.fightBoss.id].name}
          href={bossHref(hub.fightBoss.id)}
          onDrop={hub.dropFight}
        />
      ) : null}
      <BossList entries={hub.entries} />
      <p className="text-[13px] text-ink-3">{STR.playground.footnote}</p>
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
