import {
  CaretDown,
  Gear,
  MagnifyingGlass,
  SignOut,
  X,
  type Icon as PhosphorIcon,
} from '@phosphor-icons/react';
import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import type { NavChild, NavItem, NavMetrics, NavSection } from '@/features/access/constants';
import { useAccess } from '@/features/access/hooks/use-access';
import { UpgradeCta } from '@/features/access/components/upgrade-cta';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { UserAvatar } from '@/features/profile/components/user-avatar';
import { accountLabel } from '@/features/profile/utils/account-label';
import {
  isGroupOpen,
  nextOpenGroup,
  type ChosenGroup,
} from '@/features/shell/utils/sidebar-groups';
import { useCloseMenuOnNavigate } from '@/features/shell/hooks/use-sidebar';
import { useSidebarSearch } from '@/features/shell/hooks/use-sidebar-search';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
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



function SidebarSectionLabel({ section }: { section: NavSection }) {
  return (
    <li role="presentation" className="group-data-[state=collapsed]/sidebar:hidden">
      <span className="mt-3 mb-0.5 block px-2 text-[13px] font-semibold tracking-wide text-ink-3 uppercase">
        {STR.nav.sections[section]}
      </span>
    </li>
  );
}


function SidebarNavIcon({ icon: Icon, active }: { icon: PhosphorIcon; active: boolean }) {
  return (
    <span
      className={cn(
        'grid size-7 shrink-0 place-items-center rounded-md transition-colors',
        active ? 'bg-accent-soft text-accent-text' : 'bg-surface-2 text-ink-2',
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </span>
  );
}

function AppSidebarNavBody({
  items,
  metrics,
  searching,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
  
  searching: boolean;
}) {
  const [location] = useLocation();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  
  const [chosenGroup, setChosenGroup] = useState<ChosenGroup>(null);

  
  const mainItems = items.filter((item) => item.section === undefined);
  const sectionItems = items.filter((item) => item.section !== undefined);
  
  const sectionName = sectionItems[0]?.section;

  
  const renderItem = (item: NavItem) => {
    const isActive =
      item.href === ROUTES.home ? location === item.href : location.startsWith(item.href);
    const metric = metrics?.[item.id];
    const Icon = item.icon;
    const children = item.children ?? [];
    const hasChildren = children.length > 0;
    
    const open =
      hasChildren &&
      (searching || isGroupOpen(chosenGroup, item.id, location.startsWith(item.href)));
    const submenuId = `sidebar-submenu-${item.id}`;
    
    const tooltip = [item.label, metric ? `${metric.title}: ${metric.value}` : null]
      .filter(Boolean)
      .join(' — ');

    const content = (
      <>
        <SidebarNavIcon icon={Icon} active={isActive} />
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
                  'figure rounded-full px-1.5 py-0.5 text-[13px] leading-none font-semibold',
                  isActive ? 'bg-surface text-ink' : 'bg-surface-3 text-ink-2',
                )}
              >
                {metric.value}
              </span>
            ) : null}
            {hasChildren ? (
              <CaretDown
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
            <Link href={item.href} aria-current={!hasChildren && isActive ? 'page' : undefined}>
              {content}
            </Link>
          </SidebarMenuButton>
        )}
        {hasChildren && !collapsed && open ? (
          <SidebarNavChildren id={submenuId} items={children} />
        ) : null}
      </SidebarMenuItem>
    );
  };

  return (
    
    <SidebarMenu>
      {mainItems.map(renderItem)}
      {sectionName && sectionItems.length > 0 ? (
        <>
          <SidebarSectionLabel section={sectionName} />
          {sectionItems.map(renderItem)}
        </>
      ) : null}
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
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-2 rounded-md py-1.5 pr-2 pl-2 text-[15px] transition-colors',
                isActive
                  ? 'bg-surface-2 font-medium text-ink'
                  : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
              )}
            >
              <ChildIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate">{child.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}


function SidebarSearchInput({
  value,
  onChange,
  onClear,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="relative mt-1.5">
      <MagnifyingGlass
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-3"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClear();
        }}
        aria-label={STR.shell.search}
        placeholder={STR.shell.search}
        enterKeyHint="search"
        className="h-9 w-full rounded-md border border-border bg-surface-2 pr-8 pl-8 text-[15px] text-ink transition-colors placeholder:text-ink-3 focus-visible:border-accent-edge focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none [&::-webkit-search-cancel-button]:appearance-none"
      />
      {value ? (
        <button
          type="button"
          onClick={onClear}
          aria-label={STR.shell.searchClear}
          className="hit-target absolute top-1/2 right-0 grid size-8 -translate-y-1/2 place-items-center rounded-md text-ink-3 transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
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
      
      <SidebarSettingsLink collapsed={collapsed} />
      <SidebarSeparator />
      
      {isAuthed ? <UpgradeCta /> : null}
      
      {isAuthed ? (
        <SidebarAccount name={account.name} email={account.email} tier={access.plan.tier} />
      ) : null}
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
            <SignOut aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </>
  );
}


function SidebarSeparator() {
  return <hr className="my-1 w-full border-0 border-t border-border" />;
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
          {email ? <span className="truncate text-[15px] text-ink-2">{email}</span> : null}
        </span>
      </Link>
      
      {tier ? (
        <Link
          href={ROUTES.billing}
          aria-label={`${STR.auth.tierAria}: ${tier}`}
          
          className="hit-target rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[13px] font-semibold tracking-wide text-ink-2 uppercase transition-colors hover:border-border-strong hover:text-ink group-data-[state=collapsed]/sidebar:hidden"
        >
          {tier}
        </Link>
      ) : null}
    </div>
  );
}


function SidebarSettingsLink({ collapsed }: { collapsed: boolean }) {
  const [location] = useLocation();
  const active = location.startsWith(ROUTES.settings);

  return (
    <Link
      href={ROUTES.settings}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? STR.nav.settings : undefined}
      className={cn(
        'flex min-h-11 items-center gap-2.5 rounded-md px-1.5 py-1.5 text-[15px] transition-colors',
        active
          ? 'bg-accent-soft font-medium text-ink [&_svg]:text-accent-text'
          : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        collapsed && 'justify-center',
      )}
    >
      <Gear aria-hidden="true" className="size-4 shrink-0" />
      {collapsed ? null : <span className="min-w-0 flex-1 truncate">{STR.nav.settings}</span>}
    </Link>
  );
}


function SidebarCloseOnNavigate() {
  useCloseMenuOnNavigate();
  return null;
}


export function AppSidebar({
  items,
  metrics,
  section,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
  
  section?: ReactNode;
}) {
  return (
    <Sidebar title={STR.appName} sheetTitle={STR.shell.menu} closeLabel={STR.shell.close}>
      <SidebarCloseOnNavigate />
      <AppSidebarBody items={items} metrics={metrics} section={section} />
    </Sidebar>
  );
}


function AppSidebarBody({
  items,
  metrics,
  section,
}: {
  items: readonly NavItem[];
  metrics?: NavMetrics;
  section?: ReactNode;
}) {
  const { isMobile, state } = useSidebar();
  const search = useSidebarSearch(items);

  return (
    <>
      {isMobile ? null : (
        <SidebarHeader className="flex-col items-stretch gap-0">
          <AppSidebarBrand />
          
          {!section && state === 'expanded' ? (
            <SidebarSearchInput
              value={search.query}
              onChange={search.setQuery}
              onClear={search.clear}
            />
          ) : null}
        </SidebarHeader>
      )}

      <SidebarContent>
        {section ??
          (search.items.length > 0 ? (
            <AppSidebarNavBody
              items={search.items}
              metrics={metrics}
              searching={search.searching}
            />
          ) : search.searching ? (
            <p role="status" className="px-2 py-3 text-[15px] text-ink-2">
              {STR.shell.searchEmpty}
            </p>
          ) : null)}
      </SidebarContent>
      <SidebarFooter>
        <AppSidebarFooterBody />
      </SidebarFooter>
    </>
  );
}
