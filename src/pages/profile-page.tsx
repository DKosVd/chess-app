import { Link } from 'wouter';
import { LogOut } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { TrackedThemesCard } from '@/features/profile/tracked-themes-card';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { SkeletonFigure, SkeletonStatus } from '@/components/skeletons';
import { useAccess } from '@/features/access/use-access';
import { useAuth } from '@/features/auth/use-auth';
import { useProfileScreen } from '@/features/profile/use-profile-screen';
import { UserAvatar } from '@/features/profile/user-avatar';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function ProfileHeader() {
  return <PageHeader title={STR.profile.title} description={STR.profile.lead} />;
}


function AccountCard({
  name,
  email,
  onLogout,
}: {
  name: string;
  email: string;
  onLogout: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.profile.identityTitle}</CardTitle>
        <CardDescription>{STR.profile.identityHint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <UserAvatar name={name} large />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-semibold text-ink">{name}</span>
          {email ? <span className="truncate text-[13px] text-ink-2">{email}</span> : null}
        </div>
        <Button variant="ghost" size="sm" onClick={onLogout}>
          <LogOut aria-hidden="true" />
          {STR.nav.logout}
        </Button>
      </CardContent>
    </Card>
  );
}


function PlanCard({ tier }: { tier: string | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.profile.planTitle}</CardTitle>
        <CardDescription>{STR.profile.planHint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {tier ? (
          <span className="rounded-full border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink-2 uppercase">
            {tier}
          </span>
        ) : (
          <Skeleton className="h-6 w-16 rounded-full" />
        )}
        <Link
          href={ROUTES.billing}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          {STR.profile.planCta}
        </Link>
      </CardContent>
    </Card>
  );
}


function SettingsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.profile.settingsTitle}</CardTitle>
        <CardDescription>{STR.profile.settingsHint}</CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href={ROUTES.settings}
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          {STR.profile.settingsCta}
        </Link>
      </CardContent>
    </Card>
  );
}


function RatingCard({
  rating,
  deviation,
  ratedPositions,
  group,
  isLoading,
}: {
  rating: number | null;
  deviation: number | null;
  ratedPositions: number | null;
  group: string | null;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.profile.ratingTitle}</CardTitle>
        <CardDescription>{STR.profile.ratingHint}</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <SkeletonStatus>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              <SkeletonFigure />
              <SkeletonFigure />
            </div>
          </SkeletonStatus>
        ) : (
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <Figure value={rating ?? '—'} label={STR.profile.labels.rating} />
            <Figure value={deviation ?? '—'} label={STR.profile.labels.deviation} />
            {ratedPositions !== null ? (
              <Figure
                value={ratedPositions}
                label={pluralForm(ratedPositions, STR.profile.ratedPositions)}
              />
            ) : null}
            <Figure value={group ?? STR.profile.groupNone} label={STR.profile.labels.group} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}


function ProfileBody() {
  const { name, email, rating, deviation, ratedPositions, group, isLoading } = useProfileScreen();
  const { logout } = useAuth();
  const access = useAccess();
  
  const tierLabel = access.plan.tier ? STR.billing.planNames[access.plan.tier] : null;

  return (
    <div className="flex flex-col gap-4">
      <AccountCard name={name} email={email} onLogout={logout} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PlanCard tier={tierLabel} />
        <SettingsCard />
      </div>
      <RatingCard
        rating={rating}
        deviation={deviation}
        ratedPositions={ratedPositions}
        group={group}
        isLoading={isLoading}
      />
      <TrackedThemesCard />
    </div>
  );
}


export function ProfilePage() {
  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <ProfileHeader />
      <ProfileBody />
    </div>
  );
}
