import { beforeEach, describe, expect, it } from 'vitest';

import {
  addExerciseToSession,
  addSet,
  createSession,
  deleteSession,
  finishSession,
  getActiveSession,
  getLastSetsForExercises,
  getMuscleVolume,
  getRecentSessions,
  getSession,
  getSessionExercises,
  getSessionSets,
  getSessionSummaryData,
  getWorkoutStats,
} from '../../src/data/workouts';
import { createProfile, freshDb } from '../helpers/db';

beforeEach(() => {
  freshDb();
  createProfile();
});

function addBenchPress(sessionId: string, weightKg = 100, reps = 10) {
  addExerciseToSession(sessionId, 'supino-reto');
  return addSet({ sessionId, exerciseId: 'supino-reto', weightKg, reps });
}

function finishQuickSession() {
  const id = createSession();
  addBenchPress(id);
  return finishSession(id);
}

describe('sessão de treino', () => {
  it('cria, regista séries e termina com XP, volume e PR', () => {
    const sessionId = createSession();
    addBenchPress(sessionId, 100, 10);
    addBenchPress(sessionId, 100, 8);

    const sets = getSessionSets(sessionId);
    expect(sets.map((set) => set.setNumber)).toEqual([1, 2]);
    expect(getSessionExercises(sessionId).map((exercise) => exercise.id)).toEqual(['supino-reto']);

    const summary = finishSession(sessionId);

    // 1800 kg -> 7 XP; 2 séries -> 6 XP; 1 PR -> 15 XP.
    expect(summary.xp).toBe(28);
    expect(summary.volumeKg).toBe(1800);
    expect(summary.setCount).toBe(2);
    expect(summary.prs).toHaveLength(1);
    expect(summary.prs[0].exerciseName).toBe('Supino reto com barra');
    expect(summary.consistencyHit).toBe(false);
    expect(summary.totalXpAfter).toBe(28);

    const session = getSession(sessionId);
    expect(session?.finishedAt).not.toBeNull();
    expect(session?.weeklyTarget).toBe(3);
    expect(session?.xpAwarded).toBe(28);
    expect(session?.prCount).toBe(1);

    const data = getSessionSummaryData(sessionId);
    expect(data?.exerciseCount).toBe(1);
    expect(data?.setCount).toBe(2);
    expect(data?.weekConsistencyXp).toBe(0);
    expect(data?.weeklyTarget).toBe(3);

    const recent = getRecentSessions(5);
    expect(recent).toHaveLength(1);
    expect(recent[0].id).toBe(sessionId);
    expect(recent[0].setCount).toBe(2);
    expect(recent[0].exerciseCount).toBe(1);

    expect(getMuscleVolume(30).chest).toBe(1800);
    expect(getWorkoutStats().totalVolumeKg).toBe(1800);
  });

  it('não deixa terminar o mesmo treino duas vezes', () => {
    const id = createSession();
    addBenchPress(id);
    finishSession(id);

    expect(() => finishSession(id)).toThrow(/já terminou/);
  });

  it('só permite uma sessão ativa ao mesmo tempo', () => {
    const first = createSession();
    expect(createSession()).toBe(first);
    expect(getActiveSession()?.id).toBe(first);

    addBenchPress(first);
    finishSession(first);

    expect(getActiveSession()).toBeNull();
    const second = createSession();
    expect(second).not.toBe(first);
  });

  it('um treino sem séries não pode terminar', () => {
    const id = createSession();
    expect(() => finishSession(id)).toThrow(/sem séries/);
  });

  it('apaga a sessão e tudo o que lhe pertence', () => {
    const id = createSession();
    addBenchPress(id);
    finishSession(id);

    deleteSession(id);

    expect(getSession(id)).toBeNull();
    expect(getSessionSets(id)).toEqual([]);
    expect(getSessionExercises(id)).toEqual([]);
    expect(getWorkoutStats().totalSessions).toBe(0);
    expect(getWorkoutStats().totalXp).toBe(0);
  });

  it('pré-preenche a última série de treinos anteriores', () => {
    const first = createSession();
    addBenchPress(first, 90, 8);
    finishSession(first);

    const second = createSession();
    expect(getLastSetsForExercises(second)).toEqual({
      'supino-reto': { weightKg: 90, reps: 8 },
    });
  });
});

describe('consistência', () => {
  it('dá o bónus de 15% quando a meta semanal é cumprida', () => {
    const first = finishQuickSession();
    const second = finishQuickSession();
    const third = finishQuickSession();

    // 22 XP (PR) + 7 + 7 = 36 XP de treino; 15% -> 5 XP de bónus.
    expect(first.xp).toBe(22);
    expect(second.xp).toBe(7);
    expect(third.xp).toBe(7);
    expect(third.consistencyXp).toBe(5);
    expect(third.consistencyHit).toBe(true);
    expect(third.totalXpAfter).toBe(41);

    const stats = getWorkoutStats();
    expect(stats.sessionsThisWeek).toBe(3);
    expect(stats.workoutXp).toBe(36);
    expect(stats.consistencyXp).toBe(5);
    expect(stats.totalXp).toBe(41);
    expect(stats.weekConsistencyXp).toBe(5);
    expect(stats.streakWeeks).toBe(1);
    expect(stats.weekDays[(new Date().getDay() + 6) % 7]).toBe(3);

    const summary = getSessionSummaryData(third.sessionId);
    expect(summary?.weekConsistencyXp).toBe(5);
    expect(summary?.weeklyTarget).toBe(3);
  });

  it('recalcula o bónus quando um treino é apagado', () => {
    const first = finishQuickSession();
    const second = finishQuickSession();
    const third = finishQuickSession();

    expect(getWorkoutStats().totalXp).toBe(41);

    deleteSession(third.sessionId);

    const stats = getWorkoutStats();
    expect(stats.sessionsThisWeek).toBe(2);
    expect(stats.weekConsistencyXp).toBe(0);
    expect(stats.consistencyXp).toBe(0);
    expect(stats.totalXp).toBe(first.xp + second.xp);
    expect(stats.streakWeeks).toBe(0);
  });
});
