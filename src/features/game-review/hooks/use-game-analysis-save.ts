import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { analysisGamesApi, type GameAnalysisInput } from '@/api/analysis-games';
import { analysisGamesKeys } from '@/features/game-review/api/queries';
import { annotatedPgn } from '@/features/game-review/utils/annotated-pgn';
import { analysisReport } from '@/features/game-review/utils/analysis-report';
import type { ReviewGame } from '@/features/game-review/utils/review-game';
import type { GameReviewRun } from './use-game-review-run';


export type AnalysisSaveStatus = 'idle' | 'saving' | 'saved' | 'failed';

export interface GameAnalysisSave {
  status: AnalysisSaveStatus;
  
  retry: () => void;
}

export function useGameAnalysisSave(game: ReviewGame, run: GameReviewRun): GameAnalysisSave {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AnalysisSaveStatus>('idle');
  
  const savedRef = useRef(new Set<string>());
  
  const payloadRef = useRef<GameAnalysisInput | null>(null);

  const save = useCallback(
    async (payload: GameAnalysisInput) => {
      setStatus('saving');
      try {
        await analysisGamesApi.save(payload);
        
        
        await queryClient.invalidateQueries({ queryKey: analysisGamesKeys.all });
        setStatus('saved');
      } catch {
        setStatus('failed');
      }
    },
    [queryClient],
  );

  const analysis = run.analysis;
  const key = `${game.key}#${run.depth}`;
  useEffect(() => {
    
    if (run.restored) return;
    if (run.status !== 'ready' || analysis === null) return;
    if (savedRef.current.has(key)) return;
    savedRef.current.add(key);
    const payload: GameAnalysisInput = {
      pgn: annotatedPgn(game, analysis, run.depth),
      analysis: analysisReport({
        game,
        analysis,
        depth: run.depth,
        stopped: run.stopped,
      }),
    };
    payloadRef.current = payload;
    void save(payload);
  }, [analysis, game, key, run.status, run.depth, run.stopped, save]);

  const retry = useCallback(() => {
    const payload = payloadRef.current;
    if (payload) void save(payload);
  }, [save]);

  return { status, retry };
}
