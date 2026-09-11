import { useCallback, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { drillsApi, type DrillKind, type DrillItem, type DrillStormSubmitBody } from '@/api/drills';
import type { DrillAnswer } from './use-drill-solver';


export interface DrillStormRun {
  
  current: DrillItem | null;
  index: number;
  total: number;
  correct: number;
  errors: number;
  
  done: boolean;
  
  timeSpentSeconds: number;
  
  startedAt: number;
  answer: (result: DrillAnswer) => void;
}

export function useDrillStorm(items: DrillItem[]): DrillStormRun {
  const total = items.length;
  const startedAtRef = useRef(Date.now());
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [errors, setErrors] = useState(0);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);

  const done = finishedAt !== null;

  const answer = useCallback(
    (result: DrillAnswer) => {
      if (finishedAt !== null) return;
      setCorrect((value) => (result.correct ? value + 1 : value));
      setErrors((value) => (result.correct ? value : value + 1));
      const next = index + 1;
      setIndex(next);
      if (next >= total) setFinishedAt(Date.now());
    },
    [finishedAt, index, total],
  );

  const elapsedUntil = finishedAt ?? Date.now();
  const timeSpentSeconds = Math.max(1, Math.round((elapsedUntil - startedAtRef.current) / 1000));

  return {
    current: items[index] ?? null,
    index,
    total,
    correct,
    errors,
    done,
    timeSpentSeconds,
    startedAt: startedAtRef.current,
    answer,
  };
}


export function useDrillStormSubmit(kind: DrillKind) {
  return useMutation({
    mutationFn: (body: DrillStormSubmitBody) => drillsApi.submitStorm(kind, body),
  });
}
