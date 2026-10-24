import type { Bot, BotSide } from '@/api/bots';
import type { EngineLimit } from '@/features/engine/utils/uci';
import { STR } from '@/ui/strings';
import { MEGA_DEPTH, MEGA_THINK_SECONDS } from '@/features/playground/constants';




export interface BossLook {
  
  piece: 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
  eyes: 'wide' | 'narrow' | 'sleepy' | 'closed' | 'single';
  brows: 'raised' | 'level' | 'sad';
  mouth: 'open' | 'smile' | 'flat' | 'smirk' | 'grin';
  
  badge:
    | 'cap'
    | 'headscarf'
    | 'glasses'
    | 'monocle'
    | 'crack'
    | 'baton'
    | 'moustache'
    | 'antenna'
    | 'none';
  
  tilt: number;
}


const BOSS_LOOKS: readonly BossLook[] = [
  { piece: 'pawn', eyes: 'wide', brows: 'raised', mouth: 'open', badge: 'cap', tilt: -3 },
  { piece: 'pawn', eyes: 'narrow', brows: 'level', mouth: 'smile', badge: 'headscarf', tilt: 4 },
  { piece: 'king', eyes: 'sleepy', brows: 'level', mouth: 'flat', badge: 'monocle', tilt: 2 },
  { piece: 'rook', eyes: 'narrow', brows: 'raised', mouth: 'smirk', badge: 'glasses', tilt: -2 },
  { piece: 'knight', eyes: 'wide', brows: 'raised', mouth: 'open', badge: 'none', tilt: 5 },
  { piece: 'queen', eyes: 'sleepy', brows: 'sad', mouth: 'flat', badge: 'crack', tilt: 0 },
  { piece: 'bishop', eyes: 'narrow', brows: 'level', mouth: 'smile', badge: 'baton', tilt: -4 },
  { piece: 'king', eyes: 'closed', brows: 'level', mouth: 'grin', badge: 'moustache', tilt: 3 },
  { piece: 'queen', eyes: 'single', brows: 'level', mouth: 'flat', badge: 'antenna', tilt: 0 },
];


export function lookOf(botId: string): BossLook {
  let hash = 0x811c9dc5;
  for (let index = 0; index < botId.length; index += 1) {
    hash ^= botId.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return BOSS_LOOKS[hash % BOSS_LOOKS.length];
}


export interface BossProfile {
  
  id: string;
  
  order: number;
  
  elo: number;
  
  name: string;
  
  description: string | null;
  
  fen: string;
  
  side: BotSide;
  
  timeControl: string | null;
  
  limit: EngineLimit;
  
  options?: Record<string, string | number>;
  
  threads: number | 'max';
  
  undoAllowed: boolean;
  
  coverUrl: string | null;
  look: BossLook;
}


function eloOptions(elo: number): Record<string, string | number> {
  return { UCI_LimitStrength: 'true', UCI_Elo: elo };
}


function skillOptions(skill: number): Record<string, string | number> {
  return { 'Skill Level': skill };
}

interface StrengthStep {
  
  max: number;
  limit: EngineLimit;
  
  elo?: boolean;
  
  skill?: number;
  threads: number | 'max';
}


const STRENGTH_STEPS: readonly StrengthStep[] = [
  { max: 600, limit: { nodes: 50 }, skill: 0, threads: 1 },
  { max: 900, limit: { nodes: 300 }, skill: 0, threads: 1 },
  { max: 1319, limit: { nodes: 2000 }, skill: 2, threads: 1 },
  { max: 1500, limit: { movetime: 300 }, elo: true, threads: 1 },
  { max: 1750, limit: { movetime: 500 }, elo: true, threads: 1 },
  { max: 2000, limit: { movetime: 800 }, elo: true, threads: 1 },
  { max: 2500, limit: { movetime: 1200 }, elo: true, threads: 'max' },
  { max: 2900, limit: { depth: 14 }, threads: 'max' },
  {
    max: Number.POSITIVE_INFINITY,
    limit: { depth: MEGA_DEPTH, movetime: MEGA_THINK_SECONDS * 1000 },
    threads: 'max',
  },
];


function stepForElo(elo: number): StrengthStep {
  return STRENGTH_STEPS.find((step) => elo <= step.max)!;
}


export function bossOfBot(bot: Bot, order = 0): BossProfile {
  const step = stepForElo(bot.elo);
  const options = step.elo
    ? eloOptions(bot.elo)
    : step.skill === undefined
      ? undefined
      : skillOptions(step.skill);

  return {
    id: bot.id,
    order,
    elo: bot.elo,
    name: bot.name,
    description: bot.description ?? null,
    fen: bot.fen,
    side: bot.side,
    timeControl: bot.timeControl ?? null,
    limit: step.limit,
    options,
    threads: step.threads,
    
    
    undoAllowed: bot.elo < MEGA_MIN_ELO,
    coverUrl: bot.cover?.url ?? bot.coverUrl ?? null,
    look: lookOf(bot.id),
  };
}


export function bossesOfBots(bots: readonly Bot[]): BossProfile[] {
  const sorted = [...bots].sort((a, b) => a.elo - b.elo || a.name.localeCompare(b.name));
  return sorted.map((bot, order) => bossOfBot(bot, order));
}


export const MEGA_MIN_ELO = 2500;


export type BossTierKey = 'novice' | 'club' | 'master' | 'mega';


export interface BossTier {
  key: BossTierKey;
  bosses: BossProfile[];
}


const TIER_BOUNDS: readonly { key: BossTierKey; max: number }[] = [
  { key: 'novice', max: 1319 },
  { key: 'club', max: 1799 },
  { key: 'master', max: MEGA_MIN_ELO - 1 },
  { key: 'mega', max: Number.POSITIVE_INFINITY },
];


export function bossTiersOf(bosses: readonly BossProfile[]): BossTier[] {
  return TIER_BOUNDS.map((bound, index) => {
    const min = index === 0 ? Number.NEGATIVE_INFINITY : TIER_BOUNDS[index - 1].max;
    return {
      key: bound.key,
      bosses: bosses.filter((boss) => boss.elo > min && boss.elo <= bound.max),
    };
  }).filter((tier) => tier.bosses.length > 0);
}


export function nextBossIn(
  bosses: readonly BossProfile[],
  current: BossProfile,
): BossProfile | null {
  return bosses.find((boss) => boss.order === current.order + 1) ?? null;
}


export function eloLabel(boss: BossProfile): string {
  return `${STR.playground.eloPrefix}${boss.elo}`;
}
