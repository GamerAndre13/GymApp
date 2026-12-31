import { beforeEach, describe, expect, it } from 'vitest';

import { getSessionSummaryData, getWorkoutStats, getXpBreakdown } from '../../src/data/workouts';
import { saveProfile } from '../../src/data/profile';
import { createProfile, freshDb, insertFinishedSession, weeksAgo } from '../helpers/db';

beforeEach(() => {
  freshDb();
  createProfile({ weeklyTarget: 3 });
});

function fillWeek(weeks: number, sessions: number, xp = 100, weeklyTarget: number | null = 3) {
  for (let index = 0; index < sessions; index += 1) {
    insertFinishedSession({
      id: `week-${weeks}-${index}`,
      finishedAt: weeksAgo(weeks),
      xp,
      weeklyTarget,
    });
  }
}

describe('streak', () => {
  it('conta semanas consecutivas com a meta cumprida', () => {
    fillWeek(0, 3);
    fillWeek(1, 3);
    fillWeek(2, 1);

    expect(getWorkoutStats().streakWeeks).toBe(2);
  });

  it('não zera a streak quando a semana atual ainda está a decorrer', () => {
    fillWeek(0, 1);
    fillWeek(1, 3);
    fillWeek(2, 3);

    expect(getWorkoutStats().streakWeeks).toBe(2);
  });

  it('sem treinos a streak é zero', () => {
    expect(getWorkoutStats().streakWeeks).toBe(0);
  });

  it('mudar a meta não quebra a streak de semanas já fechadas', () => {
    fillWeek(1, 3, 100, 3);
    fillWeek(2, 3, 100, 3);

    expect(getWorkoutStats().streakWeeks).toBe(2);

    saveProfile({
      name: 'André',
      bodyweightKg: 80,
      heightCm: 180,
      goal: 'maintain',
      weeklyTarget: 5,
    });

    // As semanas passadas continuam a valer com a meta que tinham (3).
    expect(getWorkoutStats().streakWeeks).toBe(2);
  });
});

describe('meta semanal no histórico', () => {
  it('guarda a meta no treino terminado', () => {
    fillWeek(0, 1);

    const session = getSessionSummaryData('week-0-0');
    expect(session?.weeklyTarget).toBe(3);
  });

  it('mudar a meta não reescreve o bónus de semanas fechadas', () => {
    fillWeek(1, 3, 100, 3);

    expect(getXpBreakdown()).toEqual({ workoutXp: 300, consistencyXp: 45, totalXp: 345 });

    saveProfile({
      name: 'André',
      bodyweightKg: 80,
      heightCm: 180,
      goal: 'maintain',
      weeklyTarget: 5,
    });

    expect(getXpBreakdown()).toEqual({ workoutXp: 300, consistencyXp: 45, totalXp: 345 });
    const summary = getSessionSummaryData('week-1-0');
    expect(summary?.weeklyTarget).toBe(3);
    expect(summary?.weekConsistencyXp).toBe(45);
  });

  it('a semana atual segue a meta atual do perfil', () => {
    fillWeek(0, 3, 100, 3);
    expect(getXpBreakdown().consistencyXp).toBe(45);
    expect(getWorkoutStats().weekConsistencyXp).toBe(45);

    saveProfile({
      name: 'André',
      bodyweightKg: 80,
      heightCm: 180,
      goal: 'maintain',
      weeklyTarget: 5,
    });

    expect(getXpBreakdown().consistencyXp).toBe(0);
    expect(getWorkoutStats().weekConsistencyXp).toBe(0);
    expect(getXpBreakdown().workoutXp).toBe(300);
  });
});
