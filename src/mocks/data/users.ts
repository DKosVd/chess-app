import type { Tier } from '@/api/auth';


export interface MockUser {
  id: string;
  email: string;
  displayName?: string;
  password: string;
  tier: Tier;
  trainingRating: number;
  ratedPositionsCount: number;
}

export const SEED_USERS: MockUser[] = [
  {
    id: 'dd6146ad-4344-4893-b123-a5051e15102b',
    email: 'lite@chess.local',
    displayName: 'Лайт Игрок',
    password: 'password123',
    tier: 'LITE',
    trainingRating: 1500,
    ratedPositionsCount: 12,
  },
  {
    id: '0a0a0a0a-0a0a-40a0-80a0-0a0a0a0a0a0a',
    email: 'pro-student@chess.local',
    displayName: 'Pro Студент',
    password: 'password123',
    tier: 'PRO',
    trainingRating: 1500,
    ratedPositionsCount: 5,
  },
  {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'editor@chess.local',
    displayName: 'Контент-редактор',
    password: 'password123',
    tier: 'PRO',
    trainingRating: 1600,
    ratedPositionsCount: 8,
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    email: 'coach@chess.local',
    displayName: 'Тренер',
    password: 'password123',
    tier: 'PRO',
    trainingRating: 1700,
    ratedPositionsCount: 10,
  },
  {
    
    id: '33333333-3333-4333-8333-333333333333',
    email: 'free@chess.local',
    displayName: 'Свободный Игрок',
    password: 'password123',
    tier: 'FREE',
    trainingRating: 1200,
    ratedPositionsCount: 0,
  },
  {
    
    id: '44444444-4444-4444-8444-444444444444',
    email: 'mfa@chess.local',
    displayName: 'Двухфакторный Игрок',
    password: 'password123',
    tier: 'LITE',
    trainingRating: 1500,
    ratedPositionsCount: 0,
  },
];
