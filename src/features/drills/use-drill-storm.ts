import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { drillsApi, type DrillKind, type DrillItem, type DrillStormSubmitBody } from '@/api/drills';
import type { DrillAnswer } from './use-drill-solver';


export type DrillStormPhase = 'solving' | 'review' | 'finished';


export interface DrillStormEntry {
  
  number: number;
  item: DrillItem;
  answer: DrillAnswer;
  
  seconds: number;
}


export interface DrillStormRun {
  
  current: DrillItem | null;
  index: number;
  total: number;
  correct: number;
  errors: number;
  
  done: boolean;
  
  timeUp: boolean;
  
  stoppedByPlayer: boolean;
  
  timeLimitSeconds: number | null;
  
  phase: DrillStormPhase;
  
  entries: DrillStormEntry[];
  
  timeSpentSeconds: number;
  
  startedAt: number;
  
  answer: (result: DrillAnswer) => void;
  
  skip: () => void;
  
  commit: () => void;
  
  finish: () => void;
}

export function useDrillStorm(
  items: DrillItem[],
  timeLimitSeconds: number | null = null,
  
  paused = false,
): DrillStormRun {
  const total = items.length;
  const startedAtRef = useRef(Date.now());
  const pausedAtRef = useRef<number | null>(paused ? Date.now() : null);
  
  
  
  useEffect(() => {
    if (paused) {
      pausedAtRef.current = Date.now();
      return;
    }
    if (pausedAtRef.current !== null) {
      startedAtRef.current += Date.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
  }, [paused]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<DrillStormPhase>(total > 0 ? 'solving' : 'finished');
  const [correct, setCorrect] = useState(0);
  const [errors, setErrors] = useState(0);
  const [entries, setEntries] = useState<DrillStormEntry[]>([]);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [timeUp, setTimeUp] = useState(false);
  const [stoppedByPlayer, setStoppedByPlayer] = useState(false);
  
  const shownAtRef = useRef(Date.now());
  const answeredAtRef = useRef(0);
  const lastAnswerRef = useRef<DrillAnswer | null>(null);

  const done = finishedAt !== null;

  const answer = useCallback(
    (result: DrillAnswer) => {
      if (finishedAt !== null || phase !== 'solving') return;
      lastAnswerRef.current = result;
      answeredAtRef.current = Date.now();
      setCorrect((value) => (result.correct ? value + 1 : value));
      setErrors((value) => (result.correct ? value : value + 1));
      setPhase('review');
    },
    [finishedAt, phase],
  );

  const commit = useCallback(() => {
    if (finishedAt !== null || phase !== 'review') return;
    const item = items[index];
    if (item) {
      const seconds = Math.max(1, Math.round((answeredAtRef.current - shownAtRef.current) / 1000));
      const answer_ = lastAnswerRef.current ?? { correct: false };
      setEntries((list) => [...list, { number: index + 1, item, answer: answer_, seconds }]);
    }
    const next = index + 1;
    if (next >= total) {
      setFinishedAt(Date.now());
      setPhase('finished');
      return;
    }
    setIndex(next);
    shownAtRef.current = Date.now();
    setPhase('solving');
  }, [finishedAt, index, items, phase, total]);

  const elapsedUntil = finishedAt ?? Date.now();
  const timeSpentSeconds = Math.max(1, Math.round((elapsedUntil - startedAtRef.current) / 1000));

  
  const skip = useCallback(() => {
    if (finishedAt !== null || phase !== 'solving') return;
    const item = items[index];
    setErrors((value) => value + 1);
    if (item) {
      const seconds = Math.max(1, Math.round((Date.now() - shownAtRef.current) / 1000));
      setEntries((list) => [
        ...list,
        { number: index + 1, item, answer: { correct: false }, seconds },
      ]);
    }
    const next = index + 1;
    if (next >= total) {
      setFinishedAt(Date.now());
      setPhase('finished');
      return;
    }
    setIndex(next);
    shownAtRef.current = Date.now();
    setPhase('solving');
  }, [finishedAt, index, items, phase, total]);

  
  const stop = useCallback(
    (byTimeout: boolean) => {
      if (finishedAt !== null) return;
      if (phase === 'review') commit();
      setTimeUp(byTimeout);
      setStoppedByPlayer(!byTimeout);
      setFinishedAt(Date.now());
      setPhase('finished');
    },
    [commit, finishedAt, phase],
  );

  const finish = useCallback(() => stop(false), [stop]);

  
  
  
  useEffect(() => {
    if (timeLimitSeconds === null || finishedAt !== null || paused) return;
    const deadline = startedAtRef.current + timeLimitSeconds * 1000;
    const id = window.setInterval(() => {
      if (Date.now() < deadline) return;
      stop(true);
    }, 500);
    return () => window.clearInterval(id);
  }, [stop, finishedAt, timeLimitSeconds, paused]);

  return {
    current: items[index] ?? null,
    index,
    total,
    correct,
    errors,
    done,
    timeUp,
    stoppedByPlayer,
    timeLimitSeconds,
    phase,
    entries,
    timeSpentSeconds,
    startedAt: startedAtRef.current,
    answer,
    skip,
    commit,
    finish,
  };
}


export function useDrillStormSubmit(kind: DrillKind) {
  return useMutation({
    mutationFn: (body: DrillStormSubmitBody) => drillsApi.submitStorm(kind, body),
  });
}
