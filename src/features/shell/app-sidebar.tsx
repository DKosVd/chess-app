import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ChevronDown, Lock, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import type { NavChild, NavItem, NavMetrics } from '@/features/access/constants';
import { useAccess } from '@/features/access/use-access';
import { useAuth } from '@/features/auth/use-auth';
import { accountLabel } from '@/features/profile/account-label';
import { UserAvatar } from '@/features/profile/user-avatar';
import { isGroupOpen, nextOpenGroup, type ChosenGroup } from '@/features/shell/sidebar-groups';
import { useCloseMenuOnNavigate } from '@/features/shell/use-sidebar';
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
  
  const [chosenGroup, setChosenGroup] = useState<ChosenGroup>(null);

  return (
    <SidebarMenu>
      {items.map((item) => {
        const isActive =
          item.href === ROUTES.home ? location === item.href : location.startsWith(item.href);
        const metric = metrics?.[item.id];
        const Icon = item.icon;
        const children = item.children ?? [];
        const hasChildren = children.length > 0;
        
        const open =
          hasChildren && isGroupOpen(chosenGroup, item.id, location.startsWith(item.href));
        const submenuId = `sidebar-submenu-${item.id}`;
        
        const lockLabel = item.locked ? STR.access.lockedNav : null;
        const tooltip = [item.label, metric ? `${metric.title}: ${metric.value}` : null, lockLabel]
          .filter(Boolean)
          .join(' — ');

        const content = (
          <>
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
                <span className="flex min-w-0 flex-1 truncate">{item.label}</span>
                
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
                {item.locked ? (
                  <Lock
                    aria-hidden="true"
                    className="size-4 shrink-0 text-ink-3"
                    data-locked="nav-item"
                  />
                ) : null}
                {hasChildren ? (
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      'size-4 shrink-0 text-ink-3 transition-transform',
                      open && 'rotate-180',
                    )}
                  />
                ) : null}
              </>
            )}
          </>
        );

        return (
          <SidebarMenuItem key={item.id}>
            {hasChildren && !collapsed ? (
              <SidebarMenuButton
                type="button"
                isActive={isActive}
                tooltip={tooltip}
                {...(item.locked ? { 'aria-label': tooltip } : {})}
                aria-expanded={open}
                aria-controls={submenuId}
                onClick={() =>
                  
                  setChosenGroup((previous) => ({
                    id: nextOpenGroup(previous?.id ?? null, item.id),
                  }))
                }
              >
                {content}
              </SidebarMenuButton>
            ) : (
              <SidebarMenuButton
                asChild
                isActive={isActive}
                
                tooltip={tooltip}
              >
                <Link
                  href={item.href}
                  
                  {...(item.locked ? { 'aria-label': tooltip } : {})}
                  aria-current={!hasChildren && isActive ? 'page' : undefined}
                >
                  {content}
                </Link>
              </SidebarMenuButton>
            )}
            {hasChildren && !collapsed && open ? (
              <SidebarNavChildren id={submenuId} items={children} />
            ) : null}
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}


function SidebarNavChildren({ id, items }: { id: string; items: readonly NavChild[] }) {
  const [location] = useLocation();

  return (
    <ul id={id} className="mt-0.5 mb-1 ml-4 flex flex-col gap-0.5 border-l border-border pl-2">
      {items.map((child) => {
        const isActive = location === child.href || location.startsWith(`${child.href}/`);
        const ChildIcon = child.icon;

        return (
          <li key={child.id} className="list-none">
            <Link
              href={child.href}
              
              {...(child.locked
                ? { 'aria-label': `${child.label} — ${STR.access.lockedNav}` }
                : {})}
              title={child.locked ? STR.access.lockedNav : undefined}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-md py-1.5 pr-2 pl-2 text-[13px] transition-colors',
                isActive
                  ? 'bg-surface-2 font-medium text-ink'
                  : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
              )}
            >
              <ChildIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{child.label}</span>
              {child.locked ? (
                <Lock aria-hidden="true" className="size-3.5 shrink-0 text-ink-3" />
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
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
        className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-md px-1.5 py-1.5 transition-colors hover:bg-surface-2"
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
      ) : null}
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
      ) : null}
      <SidebarSeparator />
      <div className={cn('flex gap-2', collapsed ? 'flex-col items-center' : 'items-center')}>
        <ThemeSwitch vertical={collapsed} />
        {isAuthed ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={logout}
            aria-label={STR.nav.logout}
            className={cn('size-11', !collapsed && 'ml-auto')}
          >
            <LogOut aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </>
  );
}


function SidebarCloseOnNavigate() {
  useCloseMenuOnNavigate();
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
    <Sidebar title={STR.appName} sheetTitle={STR.shell.menu} closeLabel={STR.shell.close}>
      <SidebarCloseOnNavigate />
      <AppSidebarBody items={items} metrics={metrics} />
    </Sidebar>
  );
}


function AppSidebarBody({ items, metrics }: { items: readonly NavItem[]; metrics?: NavMetrics }) {
  const { isMobile } = useSidebar();

  return (
    <>
      {isMobile ? null : (
        <SidebarHeader className="justify-between">
          <AppSidebarBrand />
          
          <SidebarTrigger label={STR.shell.toggle} className="hidden lg:inline-flex" />
        </SidebarHeader>
      )}

      <SidebarContent>
        {items.length > 0 ? <AppSidebarNavBody items={items} metrics={metrics} /> : null}
      </SidebarContent>

      <SidebarFooter>
        <AppSidebarFooterBody />
      </SidebarFooter>
    </>
  );
}
