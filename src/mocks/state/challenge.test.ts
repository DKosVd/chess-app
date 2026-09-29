import { beforeEach, describe, expect, it } from 'vitest';
import { challengeLeaderboard, resetChallengeState, submitChallengeAttempt } from './challenge';



const USER = 'user-1';
const DATE = '2026-09-29';


const submit = (correct: number, errors: number, timeSpentSeconds: number) =>
  submitChallengeAttempt(USER, { date: DATE, correct, errors, timeSpentSeconds });


const myRow = (date = DATE) => challengeLeaderboard(USER, date).find((e) => e.userId === USER);

const myRowsCount = (date = DATE) =>
  challengeLeaderboard(USER, date).filter((e) => e.userId === USER).length;

describe('Моки челленджа: повторная сдача', () => {
  beforeEach(() => {
    resetChallengeState();
  });

  it('повтор принимается, а строка дня остаётся одна', () => {
    
    const first = submit(5, 1, 60);
    const second = submit(9, 0, 90);

    
    expect(second.correct).toBe(9);
    expect(second.id).toBe(first.id);
    expect(myRowsCount()).toBe(1);
  });

  it('результат хуже сохранённого не затирает его', () => {
    
    const best = submit(9, 0, 90);

    
    const worse = submit(2, 0, 10);

    
    expect(worse).toMatchObject({ correct: best.correct, timeSpentSeconds: best.timeSpentSeconds });
    
    expect(myRow()).toMatchObject({
      correct: 9,
      errors: 0,
      timeSpentSeconds: 90,
    });
  });

  it('при равном счёте сравниваются ошибки, потом время', () => {
    
    submit(7, 2, 120);

    
    expect(submit(7, 1, 200)).toMatchObject({ errors: 1 });
    
    expect(submit(7, 1, 100)).toMatchObject({ timeSpentSeconds: 100 });
    
    expect(submit(7, 1, 300)).toMatchObject({ timeSpentSeconds: 100 });
  });

  it('дни не смешиваются: у каждой даты своя лучшая строка', () => {
    
    submit(9, 0, 90);

    
    const other = submitChallengeAttempt(USER, {
      date: '2026-09-28',
      correct: 1,
      errors: 0,
      timeSpentSeconds: 5,
    });

    
    expect(other.correct).toBe(1);
    expect(myRow()).toMatchObject({ correct: 9 });
    expect(myRow('2026-09-28')).toMatchObject({ correct: 1 });
  });
});
