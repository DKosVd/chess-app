import { type Icon as PhosphorIcon } from '@phosphor-icons/react';
import type { Tier } from '@/api/auth';
import type { BillingStatus, SubscriptionInfo } from '@/api/billing';
import {
  ACCESS,
  LIMITS,
  type AccessFeature,
  type AccessLimit,
  type AppNavId,
  type NavChild,
  type NavItem,
  type NavSection,
} from '@/features/access/constants';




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


export interface NavEntry {
  path: string;
  feature?: AccessFeature;
  nav?: {
    id: AppNavId;
    label: string;
    icon: PhosphorIcon;
    
    section?: NavSection;
    
    children?: readonly NavChildEntry[];
  };
}


export interface NavChildEntry {
  id: AppNavId;
  href: string;
  label: string;
  icon: PhosphorIcon;
  feature?: AccessFeature;
}


export function navItemsOf<T extends NavEntry>(entries: readonly T[]): NavItem[] {
  return entries
    .filter((entry) => entry.nav)
    .map((entry) => {
      const children = navChildrenOf(entry.nav?.children);
      return {
        id: entry.nav!.id,
        href: entry.path,
        label: entry.nav!.label,
        icon: entry.nav!.icon,
        ...(entry.nav!.section ? { section: entry.nav!.section } : null),
        ...(children.length > 0 ? { children } : null),
      };
    });
}


function navChildrenOf(children: readonly NavChildEntry[] | undefined): NavChild[] {
  return (children ?? []).map((child) => ({
    id: child.id,
    href: child.href,
    label: child.label,
    icon: child.icon,
  }));
}
