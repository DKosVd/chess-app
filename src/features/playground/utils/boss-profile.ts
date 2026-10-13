import type { EngineLimit } from '@/features/engine/utils/uci';
import { STR } from '@/ui/strings';
import { MEGA_DEPTH, MEGA_ORDER, MEGA_THINK_SECONDS } from '@/features/playground/constants';




export const BOSS_IDS = [
  'gosha-gambit',
  'baba-zina',
  'uncle-pat',
  'larisa-rook',
  'knight-in-vacuum',
  'porcelain-queen',
  'maestro-mate',
  'endgame-edik',
  'cyclop-22',
] as const;

export type BossId = (typeof BOSS_IDS)[number];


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


export interface BossProfile {
  id: BossId;
  
  order: number;
  
  elo: number;
  
  limit: EngineLimit;
  
  options?: Record<string, string | number>;
  
  threads: number | 'max';
  
  undoAllowed: boolean;
  look: BossLook;
}


function eloOptions(elo: number): Record<string, string | number> {
  return { UCI_LimitStrength: 'true', UCI_Elo: elo };
}


function skillOptions(skill: number): Record<string, string | number> {
  return { 'Skill Level': skill };
}


export const BOSSES: readonly BossProfile[] = [
  {
    id: 'gosha-gambit',
    order: 0,
    elo: 400,
    limit: { nodes: 50 },
    options: skillOptions(0),
    threads: 1,
    undoAllowed: true,
    look: { piece: 'pawn', eyes: 'wide', brows: 'raised', mouth: 'open', badge: 'cap', tilt: -3 },
  },
  {
    id: 'baba-zina',
    order: 1,
    elo: 700,
    limit: { nodes: 300 },
    options: skillOptions(0),
    threads: 1,
    undoAllowed: true,
    look: {
      piece: 'pawn',
      eyes: 'narrow',
      brows: 'level',
      mouth: 'smile',
      badge: 'headscarf',
      tilt: 4,
    },
  },
  {
    id: 'uncle-pat',
    order: 2,
    elo: 1000,
    limit: { nodes: 2000 },
    options: skillOptions(2),
    threads: 1,
    undoAllowed: true,
    look: {
      piece: 'king',
      eyes: 'sleepy',
      brows: 'level',
      mouth: 'flat',
      badge: 'monocle',
      tilt: 2,
    },
  },
  {
    id: 'larisa-rook',
    order: 3,
    elo: 1320,
    limit: { movetime: 300 },
    options: eloOptions(1320),
    threads: 1,
    undoAllowed: true,
    look: {
      piece: 'rook',
      eyes: 'narrow',
      brows: 'raised',
      mouth: 'smirk',
      badge: 'glasses',
      tilt: -2,
    },
  },
  {
    id: 'knight-in-vacuum',
    order: 4,
    elo: 1600,
    limit: { movetime: 500 },
    options: eloOptions(1600),
    threads: 1,
    undoAllowed: true,
    look: {
      piece: 'knight',
      eyes: 'wide',
      brows: 'raised',
      mouth: 'open',
      badge: 'none',
      tilt: 5,
    },
  },
  {
    id: 'porcelain-queen',
    order: 5,
    elo: 1900,
    limit: { movetime: 800 },
    options: eloOptions(1900),
    threads: 1,
    undoAllowed: true,
    look: {
      piece: 'queen',
      eyes: 'sleepy',
      brows: 'sad',
      mouth: 'flat',
      badge: 'crack',
      tilt: 0,
    },
  },
  {
    id: 'maestro-mate',
    order: 6,
    elo: 2300,
    limit: { movetime: 1200 },
    options: eloOptions(2300),
    threads: 'max',
    undoAllowed: true,
    look: {
      piece: 'bishop',
      eyes: 'narrow',
      brows: 'level',
      mouth: 'smile',
      badge: 'baton',
      tilt: -4,
    },
  },
  {
    id: 'endgame-edik',
    order: 7,
    elo: 2700,
    limit: { depth: 14 },
    threads: 'max',
    undoAllowed: true,
    look: {
      piece: 'king',
      eyes: 'closed',
      brows: 'level',
      mouth: 'grin',
      badge: 'moustache',
      tilt: 3,
    },
  },
  {
    id: 'cyclop-22',
    order: MEGA_ORDER,
    elo: 3000,
    limit: { depth: MEGA_DEPTH, movetime: MEGA_THINK_SECONDS * 1000 },
    threads: 'max',
    undoAllowed: false,
    look: {
      piece: 'queen',
      eyes: 'single',
      brows: 'level',
      mouth: 'flat',
      badge: 'antenna',
      tilt: 0,
    },
  },
];


export const BOSS_COUNT = BOSSES.length;


export const BOSS_TIERS = [
  { key: 'novice', ids: ['gosha-gambit', 'baba-zina', 'uncle-pat'] },
  { key: 'club', ids: ['larisa-rook', 'knight-in-vacuum'] },
  { key: 'master', ids: ['porcelain-queen', 'maestro-mate', 'endgame-edik'] },
  { key: 'mega', ids: ['cyclop-22'] },
] as const satisfies readonly { readonly key: string; readonly ids: readonly BossId[] }[];


export type BossTierKey = (typeof BOSS_TIERS)[number]['key'];


export interface BossTier {
  key: BossTierKey;
  bosses: BossProfile[];
}


export function bossTiers(): BossTier[] {
  return BOSS_TIERS.map((tier) => ({
    key: tier.key,
    bosses: BOSSES.filter((boss) => (tier.ids as readonly BossId[]).includes(boss.id)),
  }));
}


export function bossById(id: string): BossProfile | null {
  return BOSSES.find((boss) => boss.id === id) ?? null;
}


export function isMegaBoss(boss: BossProfile): boolean {
  return boss.order === MEGA_ORDER;
}


export function nextBoss(boss: BossProfile): BossProfile | null {
  return BOSSES.find((candidate) => candidate.order === boss.order + 1) ?? null;
}


export function eloLabel(boss: BossProfile): string {
  return isMegaBoss(boss) ? STR.playground.megaElo : `${STR.playground.eloPrefix}${boss.elo}`;
}
