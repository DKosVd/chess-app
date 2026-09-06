import type { Tier } from '@/api/auth';
import type { BillingStatus } from '@/api/billing';



export interface MockBillingEntry {
  status: BillingStatus;
  
  trialEndsAt: string | null;
  activatedAt: string;
}

function dbKey(userId: string): string {
  return `ctp.billing.mock.${userId}`;
}

function isValidStatus(value: unknown): value is BillingStatus {
  return value === 'TRIALING' || value === 'ACTIVE';
}


export function readBillingEntry(userId: string): MockBillingEntry | null {
  try {
    const raw = localStorage.getItem(dbKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<MockBillingEntry>;
    if (!isValidStatus(parsed.status)) return null;
    return {
      status: parsed.status,
      trialEndsAt: typeof parsed.trialEndsAt === 'string' ? parsed.trialEndsAt : null,
      activatedAt: typeof parsed.activatedAt === 'string' ? parsed.activatedAt : '',
    };
  } catch {
    return null;
  }
}

export function writeBillingEntry(userId: string, entry: MockBillingEntry): void {
  try {
    localStorage.setItem(dbKey(userId), JSON.stringify(entry));
  } catch {
    
  }
}

export function clearBillingEntry(userId: string): void {
  try {
    localStorage.removeItem(dbKey(userId));
  } catch {
    
  }
}


export function isBillingActive(entry: MockBillingEntry | null, now: number = Date.now()): boolean {
  if (!entry) return false;
  if (entry.status === 'ACTIVE') return true;
  if (entry.status === 'TRIALING') {
    return entry.trialEndsAt !== null && new Date(entry.trialEndsAt).getTime() > now;
  }
  return false;
}


export function effectiveMockTier(seedTier: Tier, userId: string): Tier {
  if (seedTier === 'PRO') return 'PRO';
  return isBillingActive(readBillingEntry(userId)) ? 'LITE' : seedTier;
}
