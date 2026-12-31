import { db, initDb } from '../../src/db';
import { saveProfile, type ProfileInput } from '../../src/data/profile';
import { addDays, startOfWeek } from '../../src/domain/dates';
import { resetTestDatabase } from '../mocks/expo-sqlite';

export function freshDb() {
  resetTestDatabase();
  initDb();
}

export function createProfile(overrides: Partial<ProfileInput> = {}) {
  return saveProfile({
    name: 'André',
    bodyweightKg: 80,
    heightCm: 180,
    goal: 'maintain',
    weeklyTarget: 3,
    ...overrides,
  });
}

interface PastSession {
  id: string;
  finishedAt: string;
  xp: number;
  weeklyTarget?: number | null;
}

/** Insere um treino já terminado, para testar semanas passadas sem viajar no tempo. */
export function insertFinishedSession({
  id,
  finishedAt,
  xp,
  weeklyTarget = null,
}: PastSession) {
  const startedAt = new Date(new Date(finishedAt).getTime() - 60 * 60 * 1000).toISOString();
  db.runSync(
    `INSERT INTO workout_sessions
       (id, started_at, finished_at, total_volume_kg, xp_awarded, pr_count, weekly_target)
     VALUES (?, ?, ?, 0, ?, 0, ?)`,
    [id, startedAt, finishedAt, xp, weeklyTarget],
  );
}

/** Data local (ISO) numa semana passada, com hora a meio do dia. */
export function weeksAgo(weeks: number, dayOffset = 0): string {
  const date = addDays(startOfWeek(), -7 * weeks + dayOffset);
  date.setHours(19, 0, 0, 0);
  return date.toISOString();
}
