import type { DiagnosticResult } from '@/api/diagnostic';
import type { Session, SessionAttempt } from '@/api/session';
import { ApiError } from '@/lib/api';
import { HTTP_STATUS } from '@/constants';
import { DEMO_POSITIONS, DEMO_POSITION_IDS } from '@/mocks/data/positions';
import { createSession, registerSessionEffect } from './sessions';
import { getProgressSnapshot } from './progress';



interface DiagnosticRecord {
  result: DiagnosticResult;
}

const store = new Map<string, DiagnosticRecord>();


function groupCodeFor(rating: number): string {
  if (rating <= 1400) return 'A';
  if (rating <= 1599) return 'B';
  if (rating <= 1799) return 'C';
  return 'D';
}


export function startDiagnosticSession(userId: string): Session {
  return createSession(userId, 'DIAGNOSTIC', DEMO_POSITION_IDS);
}


function buildResult(userId: string, attempts: SessionAttempt[]): DiagnosticResult {
  const base = getProgressSnapshot(userId).trainingRating;
  const attemptsCount = attempts.length;
  const solved = attempts.filter((a) => a.result.startsWith('SOLVED')).length;

  const accuracy = attemptsCount === 0 ? 0 : solved / attemptsCount;
  
  const rating = Math.max(
    800,
    Math.min(2400, Math.round(base + (accuracy - 0.5) * 400)),
  );

  
  const byCategory = new Map<
    string,
    { solved: number; errors: number; attempts: number }
  >();
  for (const attempt of attempts) {
    const position = DEMO_POSITIONS.find((p) => p.id === attempt.positionId);
    const category = position?.category ?? 'TACTICS';
    const rec = byCategory.get(category) ?? { solved: 0, errors: 0, attempts: 0 };
    rec.attempts += 1;
    if (attempt.result.startsWith('SOLVED')) rec.solved += 1;
    if (attempt.hadError || attempt.result === 'FAILED') rec.errors += 1;
    byCategory.set(category, rec);
  }

  const strengths = [...byCategory.entries()]
    .filter(([, rec]) => rec.attempts > 0 && rec.errors === 0 && rec.solved > 0)
    .map(([category]) => category);
  const growthAreas = [...byCategory.entries()]
    .filter(([, rec]) => rec.errors > 0)
    .map(([category]) => category);

  return {
    trainingRating: rating,
    groupCode: groupCodeFor(rating),
    strengths: strengths.slice(0, 2),
    growthAreas: growthAreas.slice(0, 2),
    calibrationProgress: `${attemptsCount}/60`,
  };
}


registerSessionEffect(({ userId, type, attempts }) => {
  if (type !== 'DIAGNOSTIC' || !userId) return;
  store.set(userId, { result: buildResult(userId, attempts) });
});


export function skipDiagnostic(userId: string): DiagnosticResult {
  const rating = getProgressSnapshot(userId).trainingRating;
  const result: DiagnosticResult = {
    trainingRating: rating,
    groupCode: groupCodeFor(rating),
    strengths: [],
    growthAreas: [],
    calibrationProgress: '0/60',
  };
  store.set(userId, { result });
  return result;
}


export function diagnosticResultOr404(userId: string): DiagnosticResult {
  const record = store.get(userId);
  if (!record) {
    throw new ApiError('Diagnostic not completed', HTTP_STATUS.NOT_FOUND);
  }
  return record.result;
}
