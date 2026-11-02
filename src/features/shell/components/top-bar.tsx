import { SignOut } from '@phosphor-icons/react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { UpgradeCta } from '@/features/access/components/upgrade-cta';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useProgress } from '@/features/progress/hooks/use-progress';
import { UserAvatar } from '@/features/profile/components/user-avatar';
import { accountLabel } from '@/features/profile/utils/account-label';
import { StreakChip } from '@/features/stats/components/streak-chip';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


export function TopBar() {
  return (
    <header
      aria-label={STR.shell.topBar}
      className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-bg/80 px-2 py-2 backdrop-blur-md"
    >
      <TopBarActions />
    </header>
  );
}


function TopBarStreak() {
  const { user } = useAuth();
  const { data } = useProgress(user?.id);

  if (!data) return null;
  return <StreakChip days={data.streak} />;
}


function TopBarActions() {
  const { user, logout } = useAuth();
  if (!user) return null;

  const account = accountLabel(user);

  return (
    <div className="ml-auto flex items-center gap-2">
      <UpgradeCta layout="pill" />
      <TopBarStreak />
      <Link
        href={ROUTES.profile}
        aria-label={STR.shell.profile}
        
        className="hit-target flex items-center rounded-full transition-opacity hover:opacity-80"
      >
        <UserAvatar name={account.name} />
      </Link>
      <Button
        variant="ghost"
        size="icon"
        onClick={logout}
        aria-label={STR.nav.logout}
        
        className="size-11"
      >
        <SignOut aria-hidden="true" />
      </Button>
    </div>
  );
}
