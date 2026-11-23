import { SignOut } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Figure } from '@/components/ui/figure';
import { PageHeader } from '@/components/ui/page-header';
import { LoadingArea } from '@/components/ui/loader';
import { useAccess } from '@/features/access/hooks/use-access';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useProfileScreen } from '@/features/profile/hooks/use-profile-screen';
import { useDeleteAccount } from '@/features/profile/hooks/use-delete-account';
import { UserAvatar } from '@/features/profile/components/user-avatar';
import { PersonalDataSection } from '@/features/profile/components/personal-data-section';
import { AchievementsSection } from '@/features/gamification/components/achievements-section';
import { GamificationProfileCard } from '@/features/gamification/components/gamification-profile-card';
import { ReferralCard } from '@/features/referrals/components/referral-card';
import { cn } from '@/lib/cn';
import { pluralForm } from '@/lib/plural';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function ProfileHeader() {
  return <PageHeader title={STR.profile.title} />;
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
        <UserAvatar name={name} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-semibold text-ink">{name}</span>
          {email ? <span className="truncate text-[13px] text-ink-2">{email}</span> : null}
        </div>
        <Button variant="ghost" size="sm" onClick={onLogout}>
          <SignOut aria-hidden="true" />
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
          <Badge size="lg" className="font-semibold tracking-wide uppercase">
            {tier}
          </Badge>
        ) : null}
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
  ratedPositions,
  group,
  isLoading,
}: {
  rating: number | null;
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
          <LoadingArea />
        ) : (
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <Figure value={rating ?? '—'} label={STR.profile.labels.rating} />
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


function DeleteAccountCard({
  asking,
  isDeleting,
  failed,
  onAsk,
  onCancel,
  onConfirm,
}: {
  asking: boolean;
  isDeleting: boolean;
  failed: boolean;
  onAsk: () => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2">{STR.profile.deleteTitle}</CardTitle>
        <CardDescription>{STR.profile.deleteHint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {asking ? (
            <>
              <Button type="button" variant="destructive" disabled={isDeleting} onClick={onConfirm}>
                {STR.profile.deleteConfirm}
              </Button>
              <Button type="button" variant="ghost" disabled={isDeleting} onClick={onCancel}>
                {STR.profile.deleteCancel}
              </Button>
            </>
          ) : (
            <Button type="button" variant="destructive" disabled={isDeleting} onClick={onAsk}>
              {STR.profile.deleteCta}
            </Button>
          )}
        </div>
        {isDeleting ? (
          <p role="status" className="text-[13px] text-ink-2">
            {STR.profile.deleteSending}
          </p>
        ) : failed ? (
          <p role="alert" className="text-[13px] text-miss-text">
            {STR.profile.deleteError}
          </p>
        ) : asking ? (
          <p role="status" className="text-[13px] font-medium text-ink-2">
            {STR.profile.deleteAsk}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}


function ProfileBody() {
  const { name, email, rating, ratedPositions, group, isLoading } = useProfileScreen();
  const { logout } = useAuth();
  const deletion = useDeleteAccount();
  const access = useAccess();
  
  const tierLabel = access.plan.tier ? STR.billing.planNames[access.plan.tier] : null;

  return (
    <div className="flex flex-col gap-4">
      <AccountCard name={name} email={email} onLogout={logout} />

      
      <div data-profile-columns className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <GamificationProfileCard rating={rating} />
          <RatingCard
            rating={rating}
            ratedPositions={ratedPositions}
            group={group}
            isLoading={isLoading}
          />
          <PlanCard tier={tierLabel} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <PersonalDataSection />
          <SettingsCard />
          <ReferralCard />
        </div>
      </div>

      <AchievementsSection />
      <DeleteAccountCard
        asking={deletion.asking}
        isDeleting={deletion.isDeleting}
        failed={deletion.failed}
        onAsk={deletion.ask}
        onCancel={deletion.cancel}
        onConfirm={deletion.confirm}
      />
    </div>
  );
}


export function ProfilePage() {
  return (
    <div className="flex max-w-6xl flex-col gap-5">
      <ProfileHeader />
      <ProfileBody />
    </div>
  );
}
