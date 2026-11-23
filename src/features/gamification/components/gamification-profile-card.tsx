import { Barbell, Storefront } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { MAX_LEVEL } from '@/features/gamification/constants';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { LevelRing, PebbleCounter, XpBar } from '@/features/gamification/components/level-ring';
import { fill } from '@/features/gamification/utils/format';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';

function Fact({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="figure truncate text-[17px] font-semibold text-ink">{value}</span>
      <span className="text-[12px] text-ink-2">{label}</span>
    </div>
  );
}


export function GamificationProfileCard({ rating }: { rating: number | null }) {
  const query = useGamification();

  if (query.isLoading) {
    return (
      <Card aria-busy="true">
        <CardContent className="flex items-center gap-4 p-5">
          <span className="size-24 animate-pulse rounded-full bg-surface-2 motion-reduce:animate-none" />
          <span className="h-20 flex-1 animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none" />
        </CardContent>
      </Card>
    );
  }

  if (query.isError || !query.data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-3 p-5">
          <p role="alert" className="text-sm text-miss-text">
            {STR.gamification.error.title}
          </p>
          <button
            type="button"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
            onClick={() => void query.refetch()}
          >
            {STR.gamification.day.retry}
          </button>
        </CardContent>
      </Card>
    );
  }

  const { profile } = query.data;
  const max = profile.level >= MAX_LEVEL;

  return (
    <Card data-gamification-profile>
      <CardHeader>
        <CardTitle as="h2">
          {fill(STR.gamification.profile.level, { level: profile.level })}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-4">
          <LevelRing
            level={profile.level}
            current={profile.levelXp}
            target={profile.levelXpToNext}
            max={max}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <XpBar
              current={profile.levelXp}
              target={profile.levelXpToNext}
              level={profile.level}
              max={max}
            />
            <div className="flex flex-wrap items-center gap-2">
              <PebbleCounter amount={profile.pebbles} />
              {profile.title ? (
                <span className="rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[12px] text-ink-2">
                  {profile.title}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-lg bg-surface-2 p-4 sm:grid-cols-4">
          <Fact value={rating ?? '—'} label={STR.gamification.profile.rating} />
          <Fact value={profile.streak} label={STR.gamification.profile.streak} />
          <Fact value={profile.trainingDays30} label={STR.gamification.profile.days30} />
          <Fact value={profile.xp} label={STR.gamification.profile.xpTotal} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={ROUTES.trainingRoom} className={cn(buttonVariants({ size: 'sm' }), 'gap-2')}>
            <Barbell aria-hidden="true" className="size-4" />
            {STR.gamification.profile.train}
          </Link>
          <Link
            href={ROUTES.shop}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-2')}
          >
            <Storefront aria-hidden="true" className="size-4" />
            {STR.gamification.profile.shop}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
