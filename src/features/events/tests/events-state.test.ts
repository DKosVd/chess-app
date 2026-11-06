import { afterEach, describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api';
import { PERSONAS } from '@/test/personas';
import {
  eventDetailOr404,
  eventHistory,
  eventSolution,
  listEvents,
  resetEventsState,
  startEventLevel,
  submitEventResult,
} from '@/mocks/state/events';


describe('mocks/state/events', () => {
  afterEach(() => resetEventsState());

  it('список отдаёт три блока, а платное событие у FREE закрыто', () => {
    const list = listEvents(PERSONAS.free.userId);
    expect(list.active.map((event) => event.id)).toContain('lost-city');
    expect(list.active.find((event) => event.id === 'ice-fortress')?.locked).toBe(true);
    expect(list.upcoming.map((event) => event.id)).toContain('desert-archive');
    expect(list.history.map((event) => event.id)).toContain('summer-quest');

    const paid = eventDetailOr404(PERSONAS.free.userId, 'ice-fortress');
    expect(paid.locked).toBe(true);
    expect(paid.levels).toEqual([]);
  });

  it('старт бота выдаёт бой, а победа двигает прогресс и норму', () => {
    const started = startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-8');
    expect(started.level.payload.kind).toBe('BOT');
    expect(started.level.payload.bot?.rating).toBeGreaterThan(0);
    expect(started.level.type).toBe('BOT');
    expect(started.level.index).toBe(8);

    const result = submitEventResult(started.attemptId, {
      outcome: 'WIN',
      moves: [],
      hintsUsed: 0,
      durationMs: 1000,
    });

    expect(result.levelState).toBe('COMPLETED');
    expect(result.progress.levelsCompleted).toBe(8);
    expect(result.progress.daily.completedToday).toBe(3);
    expect(result.progress.daily.remaining).toBe(0);
    expect(result.eventCompleted).toBe(false);
  });

  it('после выбранной нормы новый уровень не начинается', () => {
    const started = startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-8');
    submitEventResult(started.attemptId, {
      outcome: 'WIN',
      moves: [],
      hintsUsed: 0,
      durationMs: 1000,
    });

    expect(() =>
      startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-9'),
    ).toThrowError(ApiError);
  });

  it('повторный старт возвращает ту же попытку', () => {
    const first = startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-8');
    const second = startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-8');
    expect(second.attemptId).toBe(first.attemptId);
  });

  it('будущее событие не начинается', () => {
    expect(() =>
      startEventLevel(PERSONAS.lite.userId, 'desert-archive', 'desert-archive-level-1'),
    ).toThrowError(ApiError);
  });

  it('показ решения закрывает попытку и отдаёт линию', () => {
    const started = startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-1');

    const solution = eventSolution(PERSONAS.lite.userId, 'lost-city', started.attemptId);

    expect(solution.levelState).toBe('RETRY');
    expect(solution.solution.moves.length).toBeGreaterThan(0);
    expect(() => eventSolution(PERSONAS.lite.userId, 'lost-city', started.attemptId)).toThrowError(
      ApiError,
    );
  });

  it('история показывает последнюю попытку уровня', () => {
    const started = startEventLevel(PERSONAS.lite.userId, 'lost-city', 'lost-city-level-8');
    submitEventResult(started.attemptId, {
      outcome: 'WIN',
      moves: ['e2e4'],
      hintsUsed: 1,
      durationMs: 1234,
    });

    const history = eventHistory(PERSONAS.lite.userId, 'lost-city');
    const level = history.levels.find((item) => item.levelId === 'lost-city-level-8');

    expect(history.status).toBe('IN_PROGRESS');
    expect(history.levelsTotal).toBe(30);
    expect(level?.lastAttempt?.outcome).toBe('WIN');
    expect(level?.lastAttempt?.moves).toEqual(['e2e4']);
    expect(level?.attemptsCount).toBe(1);
  });
});
