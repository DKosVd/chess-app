import type { Tier } from '@/api/auth';
import type { BillingStatus, SubscriptionInfo } from '@/api/billing';
import type { LucideIcon } from 'lucide-react';
import {
  ACCESS,
  LIMITS,
  type AccessFeature,
  type AccessLimit,
  type AppNavId,
  type NavChild,
  type NavItem,
} from './constants';




export interface Subs {
  
  active: boolean;
  
  plan: Tier | null;
}


export interface AccessPlan {
  
  tier: Tier | null;
  isFree: boolean;
  isLite: boolean;
  isPro: boolean;
  
  paidActive: boolean;
  
  subscriptionStatus: 'NONE' | BillingStatus;
  
  serverStatus: SubscriptionInfo | null;
}


export function canAccess(tier: Tier | null, feature: AccessFeature): boolean {
  return tier !== null && ACCESS[feature].has(tier);
}


export function limitOf(tier: Tier | null, limit: AccessLimit): number {
  const unlimited = tier === 'LITE' || tier === 'PRO';
  return unlimited ? Number.POSITIVE_INFINITY : LIMITS[limit];
}


export function isPremiumVisible(tier: Tier | null, premium: boolean): boolean {
  return !premium || canAccess(tier, 'premiumCourse');
}


export function effectiveTier(tier: Tier | null, subs: Subs): Tier | null {
  return subs.active ? tier : 'FREE';
}


export function planOf(
  tier: Tier | null,
  subs: Subs,
  subscription: SubscriptionInfo | null,
): AccessPlan {
  const isFree = tier === 'FREE';
  const isLite = tier === 'LITE';
  const isPro = tier === 'PRO';
  
  const serverStatus = isFree ? null : subscription;
  return {
    tier,
    isFree,
    isLite,
    isPro,
    paidActive: subs.active,
    subscriptionStatus: isPro || isLite ? (serverStatus?.status ?? 'ACTIVE') : 'NONE',
    serverStatus,
  };
}


export function isRouteAllowed(
  entry: { feature?: AccessFeature },
  canAccess: (feature: AccessFeature) => boolean,
): boolean {
  return entry.feature === undefined || canAccess(entry.feature);
}

 export interface NavEntry {
  path: string;
  feature?: AccessFeature;
  nav?: {
    id: AppNavId;
    label: string;
    icon: LucideIcon;
    
    children?: readonly NavChildEntry[];
  };
}


export interface NavChildEntry {
  id: AppNavId;
  href: string;
  label: string;
  icon: LucideIcon;
  feature?: AccessFeature;
}


export function navItemsOf<T extends NavEntry>(
  entries: readonly T[],
  canAccess: (feature: AccessFeature) => boolean,
): NavItem[] {
  return entries
    .filter((entry) => entry.nav && (!entry.feature || canAccess(entry.feature)))
    .map((entry) => {
      const children = navChildrenOf(entry.nav?.children, canAccess);
      return {
        id: entry.nav!.id,
        href: entry.path,
        label: entry.nav!.label,
        icon: entry.nav!.icon,
        ...(children.length > 0 ? { children } : null),
      };
    });
}


function navChildrenOf(
  children: readonly NavChildEntry[] | undefined,
  canAccess: (feature: AccessFeature) => boolean,
): NavChild[] {
  return (children ?? [])
    .filter((child) => !child.feature || canAccess(child.feature))
    .map((child) => ({
      id: child.id,
      href: child.href,
      label: child.label,
      icon: child.icon,
    }));
}
