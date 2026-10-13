import { useMemo } from 'react';
import type { DailyPlanBlock } from '@/api/daily-plan';
import type { Position } from '@/api/session';
import { useAuthStore } from '@/features/auth/hooks/auth-store';
import { useDailyPlan } from './use-daily-plan';


export interface ThemeTask {
  position: Position;
  
  closed: boolean;
}

export interface ThemeTasks {
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
  
  missing: boolean;
  topic: string;
  
  tasks: ThemeTask[];
  
  unsolved: Position[];
  
  done: number;
}


export function themeTasksOf(block: DailyPlanBlock | null): ThemeTask[] {
  if (!block) return [];
  
  
  const closed = new Set(block.completedPositionIds ?? []);
  return (block.positions ?? []).map((position) => ({ position, closed: closed.has(position.id) }));
}


export function useThemeTasks(themeId: string): ThemeTasks {
  const userId = useAuthStore((state) => state.user?.id);
  const plan = useDailyPlan(userId);

  const block =
    (plan.data?.blocks ?? []).find((candidate) => candidate.themeId === themeId) ?? null;
  const tasks = useMemo(() => themeTasksOf(block), [block]);
  const unsolved = useMemo(
    () => tasks.filter((task) => !task.closed).map((task) => task.position),
    [tasks],
  );

  return {
    isLoading: plan.isLoading,
    isError: plan.isError,
    refetch: () => void plan.refetch(),
    
    missing: plan.data !== undefined && block === null,
    topic: block?.topic ?? '',
    tasks,
    unsolved,
    done: tasks.filter((task) => task.closed).length,
  };
}
