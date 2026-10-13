import { useCallback, useEffect, useState } from 'react';
import { ENGINE_THREADS_MAX } from '@/features/engine/constants';
import {
  analyzePosition,
  EngineUnsupportedError,
  isEngineSupported,
  type EngineScore,
} from '@/features/engine/utils/engine-client';
import type { BossProfile } from '@/features/playground/utils/boss-profile';
import { bossMoveOf } from '@/features/playground/utils/boss-move';



export type BossSearchStatus = 'idle' | 'searching' | 'ready' | 'unsupported' | 'error';

export interface BossSearch {
  status: BossSearchStatus;
  
  move: string | null;
  
  score: EngineScore | null;
  
  depth: number;
  
  retry: () => void;
}


interface SearchState {
  status: BossSearchStatus;
  move: string | null;
  score: EngineScore | null;
  depth: number;
}

const IDLE: SearchState = { status: 'idle', move: null, score: null, depth: 0 };

export function useBossSearch({
  fen,
  boss,
  enabled,
}: {
  
  fen: string;
  boss: BossProfile;
  
  enabled: boolean;
}): BossSearch {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<SearchState>(IDLE);

  useEffect(() => {
    if (!enabled) {
      setState(IDLE);
      return;
    }
    if (!isEngineSupported()) {
      setState({ ...IDLE, status: 'unsupported' });
      return;
    }

    
    
    let alive = true;
    setState({ ...IDLE, status: 'searching' });

    const handle = analyzePosition({
      fen,
      limit: boss.limit,
      multiPv: 1,
      options: boss.options,
      threads: boss.threads === 'max' ? ENGINE_THREADS_MAX : boss.threads,
      onProgress: (evaluation) => {
        if (!alive) return;
        
        
        setState((prev) =>
          prev.status === 'searching' && prev.depth !== evaluation.depth
            ? { ...prev, depth: evaluation.depth }
            : prev,
        );
      },
    });

    handle.promise
      .then((evaluation) => {
        if (!alive) return;
        setState({
          status: 'ready',
          move: bossMoveOf(evaluation),
          score: evaluation.score,
          depth: evaluation.depth,
        });
      })
      .catch((error: unknown) => {
        if (!alive) return;
        setState({
          ...IDLE,
          status: error instanceof EngineUnsupportedError ? 'unsupported' : 'error',
        });
      });

    return () => {
      alive = false;
      handle.cancel();
    };
  }, [fen, boss, enabled, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { ...state, retry };
}
