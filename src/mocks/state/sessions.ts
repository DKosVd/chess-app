import type { Position, Session, SessionAttempt, SessionType } from '@/api/session';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { DEMO_POSITIONS, DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { uuid } from '@/mocks/uuid';
import { applySessionToProgress } from './progress';



interface StoredSession {
  session: Session;
  userId: string | null;
}

const sessions = new Map<string, StoredSession>();

export function demoPositionOr404(id: string): Position {
  const position = DEMO_POSITIONS.find((p) => p.id === id);
  if (!position) {
    throw new ApiError('Position not found', HTTP_STATUS.NOT_FOUND);
  }
  return position;
}

function newSession(type: SessionType, positionIds: string[]): Session {
  return {
    id: uuid(),
    type,
    currentIndex: 0,
    positionIds,
    startedAt: new Date().toISOString(),
    finishedAt: null,
  };
}


export function createSession(userId: string, type: SessionType, positionIds: string[]): Session {
  const session = newSession(type, positionIds);
  sessions.set(session.id, { session, userId });
  return session;
}

export function startTrainingRoomSession(userId: string): Session {
  return createSession(userId, 'TRAINING_ROOM', DEMO_POSITION_IDS);
}

export function startDailyPlanSession(userId: string): Session {
  const session = createSession(userId, 'DAILY_PLAN', DEMO_POSITION_IDS);
  session.metadata = { date: new Date().toISOString().slice(0, 10) };
  return session;
}

export function findSession(sessionId: string): Session {
  const stored = sessions.get(sessionId);
  if (!stored) {
    throw new ApiError('Session not found', HTTP_STATUS.NOT_FOUND);
  }
  return stored.session;
}


export interface SessionCompletion {
  userId: string | null;
  type: SessionType;
  attempts: SessionAttempt[];
}

type SessionEffect = (completion: SessionCompletion) => void;

const sessionEffects: SessionEffect[] = [];


export function registerSessionEffect(effect: SessionEffect): void {
  sessionEffects.push(effect);
}


registerSessionEffect(({ userId, attempts }) => {
  if (userId) applySessionToProgress(userId, attempts);
});


export function completeSession(
  sessionId: string,
  attempts: SessionAttempt[],
): Session {
  const stored = sessions.get(sessionId);
  if (!stored) {
    throw new ApiError('Session not found', HTTP_STATUS.NOT_FOUND);
  }
  for (const effect of sessionEffects) {
    effect({ userId: stored.userId, type: stored.session.type, attempts });
  }
  stored.session.finishedAt = new Date().toISOString();
  return stored.session;
}
