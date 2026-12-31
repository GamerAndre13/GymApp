import * as Crypto from 'expo-crypto';

import { db } from '@/src/db';
import { getProfile } from '@/src/data/profile';
import { addDays, dateKey, startOfWeek } from '@/src/domain/dates';
import { MUSCLE_GROUPS } from '@/src/domain/muscles';
import { getRank, type Rank } from '@/src/domain/ranks';
import type { Equipment, Exercise, MuscleGroup, WorkoutSession, WorkoutSet } from '@/src/domain/types';
import {
  computeWorkoutXp,
  consistencyBonusXp,
  estimate1RM,
  type PersonalRecord,
} from '@/src/domain/xp';

interface SessionRow {
  id: string;
  started_at: string;
  finished_at: string | null;
  total_volume_kg: number;
  xp_awarded: number;
  pr_count: number;
  rank_before: string | null;
  note: string | null;
  weekly_target: number | null;
}

interface SetRow {
  id: string;
  session_id: string;
  exercise_id: string;
  set_number: number;
  weight_kg: number;
  reps: number;
  created_at: string;
}

interface ExerciseRow {
  id: string;
  name: string;
  name_en: string | null;
  muscle_group: string;
  equipment: string | null;
  is_compound: number;
  is_custom: number;
}

function mapSession(row: SessionRow): WorkoutSession {
  return {
    id: row.id,
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    totalVolumeKg: row.total_volume_kg,
    xpAwarded: row.xp_awarded,
    prCount: row.pr_count,
    rankBefore: row.rank_before,
    note: row.note,
    weeklyTarget: row.weekly_target,
  };
}

function mapSet(row: SetRow): WorkoutSet {
  return {
    id: row.id,
    sessionId: row.session_id,
    exerciseId: row.exercise_id,
    setNumber: row.set_number,
    weightKg: row.weight_kg,
    reps: row.reps,
    createdAt: row.created_at,
  };
}

function mapExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    nameEn: row.name_en ?? null,
    muscleGroup: row.muscle_group as MuscleGroup,
    equipment: (row.equipment ?? 'outro') as Equipment,
    isCompound: row.is_compound === 1,
    isCustom: row.is_custom === 1,
  };
}

export function getExercises(): Exercise[] {
  return db
    .getAllSync<ExerciseRow>('SELECT * FROM exercises ORDER BY name COLLATE NOCASE ASC')
    .map(mapExercise);
}

export function getExerciseById(id: string): Exercise | null {
  const row = db.getFirstSync<ExerciseRow>('SELECT * FROM exercises WHERE id = ?', [id]);
  return row ? mapExercise(row) : null;
}

export function getActiveSession(): WorkoutSession | null {
  const row = db.getFirstSync<SessionRow>(
    `SELECT * FROM workout_sessions
     WHERE finished_at IS NULL
     ORDER BY started_at DESC
     LIMIT 1`,
  );
  return row ? mapSession(row) : null;
}

/** Devolve a sessão ativa, ou cria uma nova. Só pode existir uma sessão ativa. */
export function createSession(): string {
  const active = getActiveSession();
  if (active) {
    return active.id;
  }

  const id = Crypto.randomUUID();
  db.runSync('INSERT INTO workout_sessions (id, started_at) VALUES (?, ?)', [
    id,
    new Date().toISOString(),
  ]);
  return id;
}

export function getSession(id: string): WorkoutSession | null {
  const row = db.getFirstSync<SessionRow>('SELECT * FROM workout_sessions WHERE id = ?', [id]);
  return row ? mapSession(row) : null;
}

export function getSessionExercises(sessionId: string): Exercise[] {
  return db
    .getAllSync<ExerciseRow>(
      `SELECT e.* FROM session_exercises se
       JOIN exercises e ON e.id = se.exercise_id
       WHERE se.session_id = ?
       ORDER BY se.position ASC`,
      [sessionId],
    )
    .map(mapExercise);
}

export function addExerciseToSession(sessionId: string, exerciseId: string) {
  const nextPosition =
    db.getFirstSync<{ next: number }>(
      'SELECT COALESCE(MAX(position), -1) + 1 AS next FROM session_exercises WHERE session_id = ?',
      [sessionId],
    )?.next ?? 0;

  db.runSync(
    'INSERT OR IGNORE INTO session_exercises (session_id, exercise_id, position) VALUES (?, ?, ?)',
    [sessionId, exerciseId, nextPosition],
  );
}

export function removeExerciseFromSession(sessionId: string, exerciseId: string) {
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM workout_sets WHERE session_id = ? AND exercise_id = ?', [
      sessionId,
      exerciseId,
    ]);
    db.runSync('DELETE FROM session_exercises WHERE session_id = ? AND exercise_id = ?', [
      sessionId,
      exerciseId,
    ]);
  });
}

export function getSessionSets(sessionId: string): WorkoutSet[] {
  return db
    .getAllSync<SetRow>(
      `SELECT ws.* FROM workout_sets ws
       JOIN session_exercises se
         ON se.session_id = ws.session_id AND se.exercise_id = ws.exercise_id
       WHERE ws.session_id = ?
       ORDER BY se.position ASC, ws.set_number ASC, ws.created_at ASC`,
      [sessionId],
    )
    .map(mapSet);
}

export function addSet(input: {
  sessionId: string;
  exerciseId: string;
  weightKg: number;
  reps: number;
}): string {
  const setNumber =
    db.getFirstSync<{ next: number }>(
      `SELECT COALESCE(MAX(set_number), 0) + 1 AS next FROM workout_sets
       WHERE session_id = ? AND exercise_id = ?`,
      [input.sessionId, input.exerciseId],
    )?.next ?? 1;

  const id = Crypto.randomUUID();
  db.runSync(
    `INSERT INTO workout_sets
       (id, session_id, exercise_id, set_number, weight_kg, reps, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.sessionId,
      input.exerciseId,
      setNumber,
      Math.max(0, input.weightKg),
      Math.max(1, Math.round(input.reps)),
      new Date().toISOString(),
    ],
  );
  return id;
}

export function deleteSet(id: string) {
  db.runSync('DELETE FROM workout_sets WHERE id = ?', [id]);
}

/** Última série feita em sessões anteriores terminadas, para pré-preencher os campos. */
export function getLastSetsForExercises(
  excludeSessionId: string,
): Record<string, { weightKg: number; reps: number }> {
  const rows = db.getAllSync<{ exercise_id: string; weight_kg: number; reps: number }>(
    `SELECT exercise_id, weight_kg, reps FROM (
       SELECT ws.exercise_id, ws.weight_kg, ws.reps,
              ROW_NUMBER() OVER (
                PARTITION BY ws.exercise_id ORDER BY ws.created_at DESC
              ) AS rn
       FROM workout_sets ws
       JOIN workout_sessions s ON s.id = ws.session_id
       WHERE s.finished_at IS NOT NULL AND ws.session_id != ?
     )
     WHERE rn = 1`,
    [excludeSessionId],
  );

  return rows.reduce<Record<string, { weightKg: number; reps: number }>>((acc, row) => {
    acc[row.exercise_id] = { weightKg: row.weight_kg, reps: row.reps };
    return acc;
  }, {});
}

interface FinishedXpRow {
  id: string;
  finished_at: string;
  xp_awarded: number;
  weekly_target: number | null;
}

export interface XpBreakdown {
  workoutXp: number;
  consistencyXp: number;
  totalXp: number;
}

/**
 * XP total = XP dos treinos + bónus de consistência por semana.
 * É recalculado a partir do histórico, por isso apagar um treino ajusta tudo.
 * A semana atual usa a meta atual do perfil; semanas fechadas usam a meta
 * registada no último treino dessa semana.
 */
export function getXpBreakdown(): XpBreakdown {
  const profileTarget = getProfile()?.weeklyTarget ?? 3;
  const rows = db.getAllSync<FinishedXpRow>(
    `SELECT id, finished_at, xp_awarded, weekly_target
     FROM workout_sessions
     WHERE finished_at IS NOT NULL
     ORDER BY finished_at ASC`,
  );

  const byWeek = new Map<string, { xp: number; sessions: number; target: number }>();
  for (const row of rows) {
    const key = dateKey(startOfWeek(new Date(row.finished_at)));
    const entry = byWeek.get(key) ?? { xp: 0, sessions: 0, target: profileTarget };
    entry.xp += row.xp_awarded;
    entry.sessions += 1;
    if (row.weekly_target != null) {
      entry.target = row.weekly_target;
    }
    byWeek.set(key, entry);
  }

  const currentWeekKey = dateKey(startOfWeek());
  let workoutXp = 0;
  let consistencyXp = 0;
  for (const [weekKey, entry] of byWeek) {
    workoutXp += entry.xp;
    const target = weekKey === currentWeekKey ? profileTarget : entry.target;
    consistencyXp += consistencyBonusXp(entry.xp, entry.sessions, target);
  }

  workoutXp = Math.round(workoutXp);

  return { workoutXp, consistencyXp, totalXp: workoutXp + consistencyXp };
}

export interface FinishSummary {
  sessionId: string;
  xp: number;
  volumeKg: number;
  setCount: number;
  prs: (PersonalRecord & { exerciseName: string })[];
  rankBefore: Rank;
  rankAfter: Rank;
  /** Bónus de consistência ganho com este treino (0 se não fechou a meta). */
  consistencyXp: number;
  consistencyHit: boolean;
  totalXpAfter: number;
}

export function finishSession(sessionId: string): FinishSummary {
  const session = getSession(sessionId);
  if (!session) {
    throw new Error('Treino não encontrado.');
  }
  if (session.finishedAt) {
    throw new Error('Este treino já terminou.');
  }

  const sets = getSessionSets(sessionId);
  if (sets.length === 0) {
    throw new Error('Um treino sem séries não pode ser terminado.');
  }

  const priorRows = db.getAllSync<{ exercise_id: string; weight_kg: number; reps: number }>(
    `SELECT ws.exercise_id, ws.weight_kg, ws.reps
     FROM workout_sets ws
     JOIN workout_sessions s ON s.id = ws.session_id
     WHERE s.finished_at IS NOT NULL AND s.id != ?`,
    [sessionId],
  );

  const previousBests: Record<string, number> = {};
  for (const row of priorRows) {
    const oneRm = estimate1RM(row.weight_kg, row.reps);
    if (oneRm > (previousBests[row.exercise_id] ?? 0)) {
      previousBests[row.exercise_id] = oneRm;
    }
  }

  const result = computeWorkoutXp(
    sets.map((set) => ({ exerciseId: set.exerciseId, weightKg: set.weightKg, reps: set.reps })),
    previousBests,
  );

  const xpBefore = getXpBreakdown();
  const rankBefore = getRank(xpBefore.totalXp);
  const finishedAt = new Date().toISOString();
  const weeklyTarget = getProfile()?.weeklyTarget ?? 3;

  db.runSync(
    `UPDATE workout_sessions
     SET finished_at = ?, total_volume_kg = ?, xp_awarded = ?, pr_count = ?, rank_before = ?,
         weekly_target = ?
     WHERE id = ?`,
    [
      finishedAt,
      result.volumeKg,
      result.xp,
      result.prs.length,
      rankBefore.id,
      weeklyTarget,
      sessionId,
    ],
  );

  const xpAfter = getXpBreakdown();
  const consistencyXp = Math.max(0, xpAfter.consistencyXp - xpBefore.consistencyXp);
  const rankAfter = getRank(xpAfter.totalXp);

  const exerciseNames = new Map(getExercises().map((exercise) => [exercise.id, exercise.name]));

  return {
    sessionId,
    xp: result.xp,
    volumeKg: result.volumeKg,
    setCount: result.setCount,
    prs: result.prs.map((pr) => ({
      ...pr,
      exerciseName: exerciseNames.get(pr.exerciseId) ?? pr.exerciseId,
    })),
    rankBefore,
    rankAfter,
    consistencyXp,
    consistencyHit: consistencyXp > 0,
    totalXpAfter: xpAfter.totalXp,
  };
}

export function deleteSession(sessionId: string) {
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM workout_sets WHERE session_id = ?', [sessionId]);
    db.runSync('DELETE FROM session_exercises WHERE session_id = ?', [sessionId]);
    db.runSync('DELETE FROM workout_sessions WHERE id = ?', [sessionId]);
  });
}

export interface RecentSession extends WorkoutSession {
  setCount: number;
  exerciseCount: number;
}

export function getRecentSessions(limit = 10): RecentSession[] {
  return db
    .getAllSync<SessionRow & { set_count: number; exercise_count: number }>(
      `SELECT s.*,
         (SELECT COUNT(*) FROM workout_sets ws WHERE ws.session_id = s.id) AS set_count,
         (SELECT COUNT(DISTINCT ws.exercise_id) FROM workout_sets ws WHERE ws.session_id = s.id)
           AS exercise_count
       FROM workout_sessions s
       WHERE s.finished_at IS NOT NULL
       ORDER BY s.finished_at DESC
       LIMIT ?`,
      [limit],
    )
    .map((row) => ({
      ...mapSession(row),
      setCount: row.set_count,
      exerciseCount: row.exercise_count,
    }));
}

export interface WorkoutStats {
  totalSessions: number;
  totalVolumeKg: number;
  workoutXp: number;
  consistencyXp: number;
  totalXp: number;
  sessionsThisWeek: number;
  volumeThisWeekKg: number;
  /** Bónus de consistência já garantido na semana atual (0 se a meta não está cumprida). */
  weekConsistencyXp: number;
  weeklyTarget: number;
  streakWeeks: number;
  lastWeekVolumeKg: number;
  /** Treinos terminados em cada dia da semana atual (segunda → domingo). */
  weekDays: number[];
}

export function getWorkoutStats(): WorkoutStats {
  const totals = db.getFirstSync<{ sessions: number; volume: number }>(
    `SELECT COUNT(*) AS sessions,
            COALESCE(SUM(total_volume_kg), 0) AS volume
     FROM workout_sessions
     WHERE finished_at IS NOT NULL`,
  );

  const weekStart = startOfWeek();
  const weekStartIso = weekStart.toISOString();
  const weekEndIso = addDays(weekStart, 7).toISOString();
  const lastWeekStartIso = addDays(weekStart, -7).toISOString();

  const thisWeek = db.getFirstSync<{ sessions: number; volume: number; xp: number }>(
    `SELECT COUNT(*) AS sessions,
            COALESCE(SUM(total_volume_kg), 0) AS volume,
            COALESCE(SUM(xp_awarded), 0) AS xp
     FROM workout_sessions
     WHERE finished_at IS NOT NULL AND finished_at >= ? AND finished_at < ?`,
    [weekStartIso, weekEndIso],
  );

  const lastWeek = db.getFirstSync<{ volume: number }>(
    `SELECT COALESCE(SUM(total_volume_kg), 0) AS volume
     FROM workout_sessions
     WHERE finished_at IS NOT NULL AND finished_at >= ? AND finished_at < ?`,
    [lastWeekStartIso, weekStartIso],
  );

  const allSessions = db.getAllSync<{ finished_at: string | null; weekly_target: number | null }>(
    'SELECT finished_at, weekly_target FROM workout_sessions WHERE finished_at IS NOT NULL',
  );

  const currentWeekKey = dateKey(startOfWeek());
  const weeklyTarget = getProfile()?.weeklyTarget ?? 3;

  // Agrega os treinos por semana e guarda a meta em vigor nessa semana
  // (snapshot do último treino). A semana atual usa sempre a meta atual.
  const weeks = new Map<string, { sessions: number; target: number }>();
  for (const session of allSessions) {
    if (!session.finished_at) {
      continue;
    }
    const key = dateKey(startOfWeek(new Date(session.finished_at)));
    const entry = weeks.get(key) ?? { sessions: 0, target: weeklyTarget };
    entry.sessions += 1;
    if (session.weekly_target != null) {
      entry.target = session.weekly_target;
    }
    weeks.set(key, entry);
  }

  const targetForWeek = (key: string) =>
    key === currentWeekKey ? weeklyTarget : (weeks.get(key)?.target ?? weeklyTarget);

  // Streak = semanas consecutivas em que a meta de treinos foi cumprida.
  // A semana atual só conta quando a meta já está fechada; caso contrário
  // começamos a contar na semana anterior (para não zerar a meio da semana).
  let cursor = startOfWeek();
  if ((weeks.get(dateKey(cursor))?.sessions ?? 0) < targetForWeek(dateKey(cursor))) {
    cursor = addDays(cursor, -7);
  }

  let streakWeeks = 0;
  while (
    (weeks.get(dateKey(cursor))?.sessions ?? 0) >= targetForWeek(dateKey(cursor))
  ) {
    streakWeeks += 1;
    cursor = addDays(cursor, -7);
  }

  const weekDays = [0, 0, 0, 0, 0, 0, 0];
  for (const session of allSessions) {
    if (!session.finished_at) {
      continue;
    }
    const finished = new Date(session.finished_at);
    if (dateKey(startOfWeek(finished)) !== currentWeekKey) {
      continue;
    }
    weekDays[(finished.getDay() + 6) % 7] += 1;
  }

  const xp = getXpBreakdown();
  const weekConsistencyXp = consistencyBonusXp(
    thisWeek?.xp ?? 0,
    thisWeek?.sessions ?? 0,
    weeklyTarget,
  );

  return {
    totalSessions: totals?.sessions ?? 0,
    totalVolumeKg: Math.round(totals?.volume ?? 0),
    workoutXp: xp.workoutXp,
    consistencyXp: xp.consistencyXp,
    totalXp: xp.totalXp,
    sessionsThisWeek: thisWeek?.sessions ?? 0,
    volumeThisWeekKg: Math.round(thisWeek?.volume ?? 0),
    weekConsistencyXp,
    weeklyTarget,
    streakWeeks,
    lastWeekVolumeKg: Math.round(lastWeek?.volume ?? 0),
    weekDays,
  };
}

export function getMuscleVolume(days = 30): Record<MuscleGroup, number> {
  const empty = MUSCLE_GROUPS.reduce<Record<MuscleGroup, number>>((acc, muscle) => {
    acc[muscle.id] = 0;
    return acc;
  }, {} as Record<MuscleGroup, number>);

  const since = addDays(new Date(), -days).toISOString();
  const rows = db.getAllSync<{ muscle_group: string; volume: number }>(
    `SELECT e.muscle_group, COALESCE(SUM(ws.weight_kg * ws.reps), 0) AS volume
     FROM workout_sets ws
     JOIN workout_sessions s ON s.id = ws.session_id
     JOIN exercises e ON e.id = ws.exercise_id
     WHERE s.finished_at IS NOT NULL AND s.started_at >= ?
     GROUP BY e.muscle_group`,
    [since],
  );

  for (const row of rows) {
    if (row.muscle_group in empty) {
      empty[row.muscle_group as MuscleGroup] = Math.round(row.volume);
    }
  }

  return empty;
}

export interface SessionSummaryData {
  session: WorkoutSession;
  exerciseCount: number;
  setCount: number;
  rankAfter: Rank;
  /** Bónus de consistência da semana do treino (0 se a meta não foi cumprida). */
  weekConsistencyXp: number;
  weeklyTarget: number;
}

export function getSessionSummaryData(sessionId: string): SessionSummaryData | null {
  const session = getSession(sessionId);
  if (!session) {
    return null;
  }

  const counts = db.getFirstSync<{ sets: number; exercises: number }>(
    `SELECT COUNT(*) AS sets, COUNT(DISTINCT exercise_id) AS exercises
     FROM workout_sets WHERE session_id = ?`,
    [sessionId],
  );

  const totalXp = getXpBreakdown().totalXp;
  const profileTarget = getProfile()?.weeklyTarget ?? 3;

  let weekConsistencyXp = 0;
  let weeklyTarget = profileTarget;
  if (session.finishedAt) {
    const weekStart = startOfWeek(new Date(session.finishedAt));
    const weekStartIso = weekStart.toISOString();
    const weekEndIso = addDays(weekStart, 7).toISOString();
    const weekRows = db.getAllSync<{ xp_awarded: number; weekly_target: number | null }>(
      `SELECT xp_awarded, weekly_target FROM workout_sessions
       WHERE finished_at IS NOT NULL AND finished_at >= ? AND finished_at < ?
       ORDER BY finished_at ASC`,
      [weekStartIso, weekEndIso],
    );
    const weekXp = weekRows.reduce((total, row) => total + row.xp_awarded, 0);

    // Semana atual: meta atual do perfil. Semana fechada: meta registada no
    // último treino dessa semana.
    const isCurrentWeek = dateKey(weekStart) === dateKey(startOfWeek());
    if (!isCurrentWeek) {
      for (const row of weekRows) {
        if (row.weekly_target != null) {
          weeklyTarget = row.weekly_target;
        }
      }
    }

    weekConsistencyXp = consistencyBonusXp(weekXp, weekRows.length, weeklyTarget);
  }

  return {
    session,
    exerciseCount: counts?.exercises ?? 0,
    setCount: counts?.sets ?? 0,
    rankAfter: getRank(totalXp),
    weekConsistencyXp,
    weeklyTarget,
  };
}
