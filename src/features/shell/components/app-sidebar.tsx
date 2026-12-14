import { useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import { Link, useLocation, useSearch } from 'wouter';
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
import type {
  AppNavId,
  NavChild,
  NavItem,
  NavMetrics,
  NavSection,
} from '@/features/access/constants';
import { useAccess } from '@/features/access/hooks/use-access';
import { UpgradeCta } from '@/features/access/components/upgrade-cta';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { accountLabel } from '@/features/profile/utils/account-label';
import {
  SidebarAnalysisIcon,
  SidebarCatalogIcon,
  SidebarChevronIcon,
  SidebarEditorIcon,
  SidebarEventsIcon,
  SidebarFeedbackIcon,
  SidebarAccountGlyph,
  SidebarGameReviewIcon,
  SidebarHomeIcon,
  SidebarLogoutIcon,
  SidebarPlaygroundIcon,
  SidebarPositionsIcon,
  SidebarSettingsIcon,
  SidebarStatsIcon,
  SidebarStudioIcon,
  SidebarTrainingIcon,
} from '@/features/shell/components/sidebar-icons';
import { SidebarLogo } from '@/features/shell/components/sidebar-logo';
import {
  isGroupOpen,
  nextOpenGroup,
  type ChosenGroup,
} from '@/features/shell/utils/sidebar-groups';
import { useCloseMenuOnNavigate } from '@/features/shell/hooks/use-sidebar';
import { navChildActive } from '@/features/shell/utils/nav-child-active';
import { ThemeSwitch } from '@/features/theme/components/theme-switch';
import { cn } from '@/lib/cn';
import { ROUTES } from '@/routes';
import { STR } from '@/ui/strings';


const NAV_ICON: Partial<Record<AppNavId, ComponentType<SVGProps<SVGSVGElement>>>> = {
  home: SidebarHomeIcon,
  events: SidebarEventsIcon,
  training: SidebarTrainingIcon,
  catalog: SidebarCatalogIcon,
  studies: SidebarStudioIcon,
  review: SidebarPositionsIcon,
  stats: SidebarStatsIcon,
  analysis: SidebarAnalysisIcon,
  gameReview: SidebarGameReviewIcon,
  editor: SidebarEditorIcon,
  playground: SidebarPlaygroundIcon,
  feedback: SidebarFeedbackIcon,
  settings: SidebarSettingsIcon,
};




function AppSidebarBrand() {
  return (
    <Link
      href={ROUTES.home}
      
      aria-label={STR.appNameShort}
      className="flex min-w-0 items-center rounded-md transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
    >
      <span
        aria-hidden="true"
        className="shrink-0 text-sm font-semibold text-ink-2 group-data-[state=expanded]/sidebar:hidden"
      >
        {STR.appNameShort.charAt(0)}
      </span>
      <SidebarLogo className="h-[50px] w-[140px] shrink-0 group-data-[state=collapsed]/sidebar:hidden" />
    </Link>
  );
}



function SidebarSectionLabel({ section }: { section: NavSection }) {
  return (
    <li role="presentation" className="group-data-[state=collapsed]/sidebar:hidden">
      <span className="mt-[25px] mb-[6px] block text-[15px] leading-none font-semibold text-ink-2">
        {STR.nav.sections[section]}
      </span>
    </li>
  );
}


function SidebarNavIcon({
  id,
  fallback: Fallback,
}: {
  id: AppNavId;
  fallback: ComponentType<SVGProps<SVGSVGElement>>;
}) {
  const Icon = NAV_ICON[id] ?? Fallback;
  return <Icon aria-hidden="true" className="size-6 shrink-0" />;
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

  
  const mainItems = items.filter((item) => item.section === undefined);
  const sectionItems = items.filter((item) => item.section !== undefined);
  
  const sectionName = sectionItems[0]?.section;

  
  const renderItem = (item: NavItem) => {
    const isActive =
      item.href === ROUTES.home ? location === item.href : location.startsWith(item.href);
    const metric = metrics?.[item.id];
    const children = item.children ?? [];
    const hasChildren = children.length > 0;
    
    const open = hasChildren && isGroupOpen(chosenGroup, item.id, location.startsWith(item.href));
    const submenuId = `sidebar-submenu-${item.id}`;
    
    const tooltip = [item.label, metric ? `${metric.title}: ${metric.value}` : null]
      .filter(Boolean)
      .join(' — ');

    const content = (
      <>
        <SidebarNavIcon id={item.id} fallback={item.icon} />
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
              <SidebarChevronIcon
                aria-hidden="true"
                className={cn(
                  'size-6 shrink-0 text-ink-3 transition-transform',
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
  const search = useSearch();

  return (
    <ul id={id} className="mt-0.5 mb-1 ml-4 flex flex-col gap-0.5 border-l border-border pl-2">
      {items.map((child) => {
        const isActive = navChildActive(child.href, location, search);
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


function SidebarAccountSection({ collapsed }: { collapsed: boolean }) {
  const [location] = useLocation();
  const { status, logout } = useAuth();
  const isAuthed = status === 'authed';
  const settingsActive = location.startsWith(ROUTES.settings);

  return (
    <>
      <li role="presentation" className="group-data-[state=collapsed]/sidebar:hidden">
        <span className="mt-[25px] mb-[6px] block text-[15px] leading-none font-semibold text-ink-2">
          {STR.shell.accountSection}
        </span>
      </li>
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={settingsActive} tooltip={STR.nav.settings}>
          <Link
            href={ROUTES.settings}
            aria-current={settingsActive ? 'page' : undefined}
            aria-label={collapsed ? STR.nav.settings : undefined}
          >
            <SidebarSettingsIcon aria-hidden="true" className="size-6 shrink-0" />
            {collapsed ? null : <span className="min-w-0 flex-1 truncate">{STR.nav.settings}</span>}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
      {isAuthed ? (
        <SidebarMenuItem>
          <button
            type="button"
            onClick={logout}
            aria-label={collapsed ? STR.nav.logout : undefined}
            className={cn(
              'flex h-[45px] w-full items-center gap-2.5 rounded-lg px-5 py-2.5 text-left text-[18px] font-medium text-miss-text transition-colors hover:bg-miss-soft focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none',
              collapsed && 'size-11 shrink-0 justify-center p-2',
            )}
          >
            <SidebarLogoutIcon aria-hidden="true" className="size-6 shrink-0" />
            {collapsed ? null : <span className="min-w-0 flex-1 truncate">{STR.nav.logout}</span>}
          </button>
        </SidebarMenuItem>
      ) : null}
    </>
  );
}


function AppSidebarFooterBody() {
  const { status, user } = useAuth();
  const access = useAccess();
  const { state, isMobile } = useSidebar();
  const isAuthed = status === 'authed' && user !== null;
  const collapsed = state === 'collapsed';
  const account = accountLabel(user);

  return (
    <>
      {isAuthed ? (
        <SidebarAccountCard name={account.name} email={account.email} tier={access.plan.tier} />
      ) : null}
      <div className={cn('flex gap-2', collapsed ? 'flex-col items-center' : 'items-center')}>
        
        {isMobile ? <ThemeSwitch vertical={collapsed} /> : null}
      </div>
    </>
  );
}


function SidebarAccountCard({
  name,
  email,
  tier,
}: {
  name: string;
  
  email: string;
  tier: string | null;
}) {
  return (
    <div
      data-sidebar-account
      className="flex flex-col gap-4 rounded-xl border border-border px-5 py-[15px] group-data-[state=collapsed]/sidebar:hidden"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href={ROUTES.profile}
          aria-label={STR.shell.profile}
          className="shrink-0 rounded-full transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-accent-edge focus-visible:outline-none"
        >
          <span className="grid size-[30px] place-items-center rounded-full bg-accent">
            <SidebarAccountGlyph
              aria-hidden="true"
              className="size-[18px] text-[color:color-mix(in_srgb,var(--accent)_55%,white)]"
            />
          </span>
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-1">
            <Link
              href={ROUTES.profile}
              className="truncate text-[16px] font-semibold text-ink underline-offset-2 hover:underline"
            >
              {name}
            </Link>
            
            {tier ? (
              <Link
                href={ROUTES.billing}
                aria-label={`${STR.auth.tierAria}: ${tier}`}
                className="hit-target shrink-0 rounded-[3px] bg-surface-2 px-1 py-0.5 text-[10px] font-medium tracking-wide text-ink-2 uppercase transition-colors hover:text-ink"
              >
                {tier}
              </Link>
            ) : null}
          </div>
          {email ? <span className="truncate text-[14px] text-ink-2">{email}</span> : null}
        </div>
      </div>
      
      <UpgradeCta />
    </div>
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
  const collapsed = state === 'collapsed' && !isMobile;

  return (
    <>
      {isMobile ? null : (
        <SidebarHeader>
          <AppSidebarBrand />
        </SidebarHeader>
      )}

      <SidebarContent>
        {section ??
          (items.length > 0 ? <AppSidebarNavBody items={items} metrics={metrics} /> : null)}
        
        <SidebarMenu>
          <SidebarAccountSection collapsed={collapsed} />
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <AppSidebarFooterBody />
      </SidebarFooter>
    </>
  );
}
