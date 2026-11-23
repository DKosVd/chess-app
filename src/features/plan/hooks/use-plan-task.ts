import { useMemo } from 'react';
import type { Position } from '@/api/session';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useGamification } from '@/features/gamification/hooks/use-gamification';
import { useDailyPlan } from '@/features/plan/hooks/use-daily-plan';
import { planPathLayout, type PlanPathPositionedNode } from '@/features/plan/utils/plan-path';

export interface PlanTask {
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  
  missing: boolean;
  
  node: PlanPathPositionedNode | null;
  
  queue: Position[];
  
  topicOf: (positionId: string) => string;
}


export function usePlanTask(positionId: string): PlanTask {
  const userId = useAuthStore((state) => state.user?.id);
  const trialActive = useGamification().data?.trial.active ?? false;
  const plan = useDailyPlan(userId, trialActive ? true : undefined);
  const nodes = useMemo(
    () => planPathLayout(plan.data?.blocks).sections.flatMap((section) => section.nodes),
    [plan.data?.blocks],
  );
  const index = nodes.findIndex((node) => node.position.id === positionId);
  const node = index >= 0 ? (nodes[index] ?? null) : null;

  const queue = useMemo(() => {
    if (!node) return [];
    return nodes
      .slice(index)
      .filter((candidate) => candidate.themeIndex === node.themeIndex && !candidate.done)
      .map((candidate) => candidate.position);
  }, [nodes, index, node]);

  const topicOf = useMemo(() => {
    const topics = new Map(
      nodes.map((candidate) => [candidate.position.id, candidate.block.topic]),
    );
    return (id: string) => topics.get(id) ?? node?.block.topic ?? '';
  }, [nodes, node]);

  return {
    isLoading: plan.isLoading,
    isError: plan.isError,
    refetch: () => void plan.refetch(),
    missing: plan.data !== undefined && (!node || queue.length === 0),
    node,
    queue,
    topicOf,
  };
}
