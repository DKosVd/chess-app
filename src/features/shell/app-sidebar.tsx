import { Link, useLocation } from 'wouter';
import { LogOut } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import type { NavItem, NavMetrics } from '@/features/access/constants';
import { useAccess } from '@/features/access/use-access';
import { useAuth } from '@/features/auth/use-auth';
import { accountLabel } from '@/features/profile/account-label';
import { UserAvatar } from '@/features/profile/user-avatar';
import { useCloseDrawerOnNavigate } from '@/features/shell/use-sidebar';
import { ThemeSwitch } from '@/features/theme/theme-switch';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';




function AppSidebarBrand() {
  return (
    <Link
      href={ROUTES.home}
      
      aria-label={STR.appNameShort}
      className="flex min-w-0 items-center gap-2.5 rounded-md px-2 py-1.5 text-ink transition-colors hover:bg-surface-2"
    >
      <span aria-hidden="true" className="shrink-0 text-sm font-semibold text-ink-2">
        {STR.appNameShort.charAt(0)}
      </span>
      <span className="min-w-0 truncate text-sm font-semibold group-data-[state=collapsed]/sidebar:hidden">
        {STR.appNameShort}
      </span>
    </Link>
  );
}


function AppSidebarNavBody({
  items,
  metrics,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
}) {
  const [location] = useLocation();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <SidebarMenu>
      {items.map((item) => {
        const isActive =
          item.href === ROUTES.home ? location === item.href : location.startsWith(item.href);
        const metric = metrics?.[item.id];
        const Icon = item.icon;

        return (
          <SidebarMenuItem key={item.id}>
            <SidebarMenuButton
              asChild
              isActive={isActive}
              
              tooltip={metric ? `${item.label} — ${metric.title}: ${metric.value}` : item.label}
            >
              <Link href={item.href} aria-current={isActive ? 'page' : undefined}>
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {collapsed ? (
                  metric ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 size-1.5 rounded-full bg-live"
                    />
                  ) : null
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    
                    {metric ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          'figure rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold',
                          isActive ? 'bg-surface text-ink' : 'bg-surface-3 text-ink-2',
                        )}
                      >
                        {metric.value}
                      </span>
                    ) : null}
                  </>
                )}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}


function SidebarAccount({
  name,
  email,
  tier,
}: {
  name: string;
  
  email: string;
  tier: string | null;
}) {
  return (
    <div className="flex items-center gap-1">
      <Link
        href={ROUTES.profile}
        aria-label={STR.shell.profile}
        title={STR.shell.profile}
        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1.5 py-1.5 transition-colors hover:bg-surface-2"
      >
        <UserAvatar name={name} />
        <span className="flex min-w-0 flex-col group-data-[state=collapsed]/sidebar:hidden">
          <span className="truncate text-sm font-medium text-ink">{name}</span>
          {email ? <span className="truncate text-[13px] text-ink-2">{email}</span> : null}
        </span>
      </Link>
      
      {tier ? (
        <Link
          href={ROUTES.billing}
          aria-label={`${STR.auth.tierAria}: ${tier}`}
          className="rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-ink-2 uppercase transition-colors hover:border-border-strong hover:text-ink group-data-[state=collapsed]/sidebar:hidden"
        >
          {tier}
        </Link>
      ) : (
        <Skeleton className="h-5 w-11 rounded-full group-data-[state=collapsed]/sidebar:hidden" />
      )}
    </div>
  );
}


function SidebarGuestLinks() {
  return (
    <div className="flex flex-col gap-1">
      <Link
        href={ROUTES.login}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'justify-start')}
      >
        {STR.nav.login}
      </Link>
      <Link
        href={ROUTES.register}
        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'justify-start')}
      >
        {STR.nav.register}
      </Link>
    </div>
  );
}


function AppSidebarFooterBody() {
  const { status, user, logout } = useAuth();
  const access = useAccess();
  const { state } = useSidebar();
  const isAuthed = status === 'authed' && user !== null;
  const collapsed = state === 'collapsed';
  const account = accountLabel(user);

  return (
    <>
      {isAuthed ? (
        <SidebarAccount name={account.name} email={account.email} tier={access.plan.tier} />
      ) : collapsed ? null : (
        <SidebarGuestLinks />
      )}
      <SidebarSeparator />
      <div className={cn('flex gap-2', collapsed ? 'flex-col items-center' : 'items-center')}>
        <ThemeSwitch vertical={collapsed} />
        {isAuthed ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            aria-label={STR.nav.logout}
            title={STR.nav.logout}
            className={cn('size-8', !collapsed && 'ml-auto')}
          >
            <LogOut aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </>
  );
}


function SidebarCloseOnNavigate() {
  useCloseDrawerOnNavigate();
  return null;
}


export function AppSidebar({
  items,
  metrics,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
}) {
  return (
    <Sidebar title={STR.appName} closeLabel={STR.shell.close}>
      <SidebarCloseOnNavigate />
      <SidebarHeader className="justify-between">
        <AppSidebarBrand />
        
        <SidebarTrigger label={STR.shell.toggle} className="hidden lg:inline-flex" />
      </SidebarHeader>

      <SidebarContent>
        {items.length > 0 ? <AppSidebarNavBody items={items} metrics={metrics} /> : null}
      </SidebarContent>

      <SidebarFooter>
        <AppSidebarFooterBody />
      </SidebarFooter>
    </Sidebar>
  );
}
