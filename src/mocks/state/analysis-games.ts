import type { GameAnalysis, GameAnalysisSummary } from '@/api/analysis-games';
import { HTTP_STATUS } from '@/constants';
import { HISTORY_LIMIT_FREE, HISTORY_LIMIT_PAID } from '@/features/game-review/constants';
import { ApiError } from '@/lib/api';
import { parsePgn } from '@/lib/pgn';
import { uuid } from '@/mocks/uuid';



interface StoredAnalysis {
  id: string;
  pgn: string;
  analysis: string;
  plies: number;
  createdAt: string;
}


const byUser = new Map<string, StoredAnalysis[]>();


export function resetAnalysisGamesState(): void {
  byUser.clear();
}

function summaryOf(entry: StoredAnalysis): GameAnalysisSummary {
  return { id: entry.id, plies: entry.plies, createdAt: entry.createdAt };
}

function fullOf(entry: StoredAnalysis): GameAnalysis {
  return { ...summaryOf(entry), pgn: entry.pgn, analysis: entry.analysis };
}


export function historyLimitFor(paid: boolean): number {
  return paid ? HISTORY_LIMIT_PAID : HISTORY_LIMIT_FREE;
}


export function saveAnalysisGame(
  userId: string,
  input: { pgn?: unknown; analysis?: unknown },
  limit: number,
): GameAnalysis {
  const pgn = typeof input.pgn === 'string' ? input.pgn : '';
  const analysis = typeof input.analysis === 'string' ? input.analysis : '';
  if (!pgn.trim() || !analysis.trim()) {
    throw new ApiError('Empty PGN or analysis', HTTP_STATUS.BAD_REQUEST);
  }
  const parsed = parsePgn(pgn);
  if (!parsed.ok) throw new ApiError(`Invalid PGN: ${parsed.error}`, HTTP_STATUS.BAD_REQUEST);

  const entry: StoredAnalysis = {
    id: uuid(),
    pgn,
    analysis,
    plies: parsed.value.nodes.length,
    createdAt: new Date().toISOString(),
  };
  const entries = byUser.get(userId) ?? [];
  
  
  byUser.set(userId, [entry, ...entries].slice(0, Math.max(1, limit)));
  return fullOf(entry);
}


export function listAnalysisGames(userId: string, pgn?: string | null): GameAnalysisSummary[] {
  const entries = byUser.get(userId) ?? [];
  const wanted = pgn ?? null;
  return entries
    .filter((entry) => wanted === null || entry.pgn.trim() === wanted.trim())
    .map(summaryOf);
}


export function analysisGameOf(userId: string, id: string): GameAnalysis {
  const entry = (byUser.get(userId) ?? []).find((candidate) => candidate.id === id);
  if (!entry) throw new ApiError('Analysis not found', HTTP_STATUS.NOT_FOUND);
  return fullOf(entry);
}
