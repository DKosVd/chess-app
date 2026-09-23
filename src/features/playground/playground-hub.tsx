import { Link } from 'wouter';
import { Lock, Play, RotateCcw, Swords } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { cn } from '@/lib/cn';
import { STR } from '@/ui/strings';
import { BossPortrait } from './boss-portrait';
import { bossHref } from './constants';
import { usePlaygroundHub, eloLabel, type LadderEntry } from './use-playground-hub';




function PlaygroundHeader() {
  return <PageHeader title={STR.playground.title} description={STR.playground.lead} />;
}


function ProgressLine({
  defeated,
  total,
  complete,
}: {
  defeated: number;
  total: number;
  complete: boolean;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
      <span className="text-sm text-ink-2">{STR.playground.progressLabel}</span>
      <span className="figure text-lg text-ink">
        {defeated} / {total}
      </span>
      {complete ? (
        <span className="rounded-full border border-good/30 bg-good/10 px-3 py-1 text-[13px] font-medium text-good">
          {STR.playground.ladderComplete}
        </span>
      ) : null}
    </div>
  );
}


function BossScore({ entry }: { entry: LadderEntry }) {
  const { record } = entry;
  const played = record.wins + record.losses + record.draws;
  if (played === 0) return null;

  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-3">
      <span title={STR.playground.scoreTitle} className="figure tabular-nums">
        {record.wins} / {record.losses} / {record.draws}
      </span>
      {record.undoneWin ? (
        <span
          title={STR.playground.undoneMarkTitle}
          className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[12px] text-ink-3"
        >
          {STR.playground.undoneMark}
        </span>
      ) : null}
    </p>
  );
}


function BossCard({ entry }: { entry: LadderEntry }) {
  const { boss, unlocked, defeated, href, status, taunt } = entry;
  const label = STR.playground.bosses[boss.id].name;

  return (
    <li
      data-boss={boss.id}
      data-state={defeated ? 'defeated' : unlocked ? 'open' : 'locked'}
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border border-border bg-surface-2 px-4 py-3',
        !unlocked && 'opacity-80',
      )}
    >
      <BossPortrait boss={boss} muted={!unlocked} />
      <div className="flex min-w-[12rem] flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[15px] leading-tight font-semibold text-ink">{label}</span>
          <span className="figure text-[13px] text-ink-3" title={STR.playground.footnote}>
            {eloLabel(boss)}
          </span>
          <span
            className={cn(
              'text-[12px]',
              defeated ? 'text-good' : unlocked ? 'text-ink-3' : 'text-ink-3',
            )}
          >
            {status}
          </span>
        </p>
        <p className="max-w-[52ch] text-[13px] text-ink-2">{taunt}</p>
        <BossScore entry={entry} />
      </div>
      {href ? (
        <Link href={href} className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}>
          {defeated ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {defeated ? STR.playground.rematchCta : STR.playground.playCta}
        </Link>
      ) : (
        <span
          className="flex items-center gap-2 px-2 text-[13px] text-ink-3"
          title={STR.playground.statusLocked}
        >
          <Lock aria-hidden="true" className="size-4" />
          {STR.playground.statusLocked}
        </span>
      )}
    </li>
  );
}


function Ladder({ entries }: { entries: LadderEntry[] }) {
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


function ResetProgress({
  resetting,
  onAsk,
  onCancel,
  onConfirm,
}: {
  resetting: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{STR.playground.resetTitle}</CardTitle>
        <CardDescription>{STR.playground.resetHint}</CardDescription>
      </CardHeader>
      <CardContent>
        {resetting ? (
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" size="sm" onClick={onConfirm}>
              {STR.playground.resetConfirm}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
              {STR.playground.resetCancel}
            </Button>
          </div>
        ) : (
          <Button type="button" variant="secondary" size="sm" onClick={onAsk}>
            {STR.playground.resetCta}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}


function PlaygroundBody() {
  const hub = usePlaygroundHub();

  return (
    <div className="flex flex-col gap-6">
      <ProgressLine defeated={hub.defeated} total={hub.total} complete={hub.complete} />
      {hub.fight && hub.fightBoss ? (
        <ResumeFight
          bossName={STR.playground.bosses[hub.fightBoss.id].name}
          href={bossHref(hub.fightBoss.id)}
          onDrop={hub.dropFight}
        />
      ) : null}
      <Ladder entries={hub.entries} />
      <ResetProgress
        resetting={hub.resetting}
        onAsk={hub.askReset}
        onCancel={hub.cancelReset}
        onConfirm={hub.confirmReset}
      />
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
