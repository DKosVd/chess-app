import { SEED_USERS, type MockUser } from '@/mocks/data/users';


export type PersonaId = 'free' | 'lite' | 'pro';

export interface Persona {
  userId: string;
  email: string;
  password: string;
  tier: MockUser['tier'];
  displayName: string;
}

function personaByEmail(email: string): Persona {
  const user = SEED_USERS.find((candidate) => candidate.email === email);
  if (!user) {
    throw new Error(`Персона не найдена в сидах моков: ${email}`);
  }
  return {
    userId: user.id,
    email: user.email,
    password: user.password,
    tier: user.tier,
    displayName: user.displayName ?? user.email,
  };
}

export const PERSONAS: Record<PersonaId, Persona> = {
  free: personaByEmail('free@chess.local'),
  lite: personaByEmail('lite@chess.local'),
  pro: personaByEmail('pro-student@chess.local'),
};
