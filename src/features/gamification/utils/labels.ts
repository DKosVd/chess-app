import type { Achievement, ShopCategory, ShopItem } from '@/api/gamification';



const ACHIEVEMENT_COLOR: Record<string, string> = {
  TASKS: 'var(--accent)',
  STREAK: 'var(--gold)',
  CHALLENGES: 'var(--accent)',
  MASTER_MOVES: 'var(--gold)',
  IDEAS: 'var(--good)',
  STUDIOS: 'var(--accent)',
  ANALYSES: 'var(--good)',
  REPORTS: 'var(--accent)',
  PURCHASES: 'var(--gold)',
};

const SHOP_COLOR: Record<ShopCategory, string> = {
  pieces: 'var(--gold)',
  boards: 'var(--good)',
  backgrounds: 'var(--accent-soft)',
  frames: 'var(--gold-light)',
  courses: 'var(--accent)',
};


export function humanizeKey(key: string): string {
  const words = key.replace(/[_./-]+/g, ' ').trim();
  if (!words) return key;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function achievementTitle(item: Achievement): string {
  return item.title?.trim() || humanizeKey(item.titleKey ?? item.code);
}

export function achievementColor(item: Achievement): string {
  return item.color?.trim() || ACHIEVEMENT_COLOR[item.category ?? ''] || 'var(--accent)';
}

export function shopItemTitle(item: ShopItem): string {
  return item.title?.trim() || humanizeKey(item.titleKey ?? item.sku);
}

export function shopItemColor(item: ShopItem): string {
  return item.color?.trim() || SHOP_COLOR[item.category] || 'var(--accent)';
}
