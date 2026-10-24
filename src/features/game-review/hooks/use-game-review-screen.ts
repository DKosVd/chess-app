import { useCallback, useEffect, useRef, useState } from 'react';
import type { MoveListAnnotation } from '@/features/board/components/move-list';
import type { EngineScore } from '@/features/engine/utils/engine-client';
import { formatLineScore } from '@/features/engine/utils/score-label';
import { STR } from '@/ui/strings';
import {
  CLASSIFICATION_COLOR_CLASS,
  classificationLabel,
  classificationSymbol,
} from '@/features/game-review/utils/classification-label';
import { DEFAULT_DEPTH, type AnalysisDepth } from '@/features/game-review/utils/depth';
import type { MoveLabel } from '@/features/game-review/utils/classification';
import type { ReviewAnalysis } from '@/features/game-review/utils/classify-game';
import type { ReviewGame } from '@/features/game-review/utils/review-game';
import { useGameReviewRun, type GameReviewRun } from './use-game-review-run';
import { useGameReviewViewer, type GameReviewViewer } from './use-game-review-viewer';



export interface GameReviewScreen {
  view: GameReviewViewer;
  run: GameReviewRun;
  
  score: EngineScore | null;
  
  scoreText: string | null;
  
  annotationOf: (nodeId: string) => MoveListAnnotation | null;
  
  hint: string;
  
  label: MoveLabel | null;
  
  partial: boolean;
  
  depth: AnalysisDepth;
  selectDepth: (depth: AnalysisDepth) => void;
  modalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

export function useGameReviewScreen(
  game: ReviewGame,
  autoStartDepth: AnalysisDepth | null = null,
  
  restored: { analysis: ReviewAnalysis; depth: AnalysisDepth | null } | null = null,
): GameReviewScreen {
  const view = useGameReviewViewer(game);
  const run = useGameReviewRun(game, restored);
  const [depth, setDepth] = useState<AnalysisDepth>(DEFAULT_DEPTH);
  
  
  const [modalOpen, setModalOpen] = useState(false);

  
  const [autoStart] = useState(autoStartDepth);
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current || autoStart === null || !run.supported) return;
    startedRef.current = true;
    run.start(autoStart);
  }, [autoStart, run]);

  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const selectDepth = useCallback((next: AnalysisDepth) => setDepth(next), []);

  const moves = run.analysis?.moves ?? null;

  
  const annotationOf = useCallback(
    (nodeId: string): MoveListAnnotation | null => {
      const label = moves?.[Number(nodeId.slice(1)) - 1]?.label ?? null;
      if (!label) return null;
      const text = classificationSymbol(label);
      
      if (!text) return null;
      return {
        text,
        title: classificationLabel(label),
        className: CLASSIFICATION_COLOR_CLASS[label],
      };
    },
    [moves],
  );

  const score = run.analysis?.evaluations[view.ply]?.score ?? null;
  
  
  
  const scoreText = run.analysis ? formatLineScore(score, view.turn) : null;
  
  
  const move = view.ply > 0 && moves ? moves[view.ply - 1] : null;
  const hint = move ? move.hint || STR.gameReview.hintMissing : '';
  
  const label = move?.label ?? null;
  const partial = moves !== null && moves.some((result) => result.label === null);

  
  
  
  
  return {
    view,
    run,
    score,
    scoreText,
    annotationOf,
    hint,
    label,
    partial,
    depth,
    selectDepth,
    modalOpen,
    openModal,
    closeModal,
  };
}
