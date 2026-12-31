import { db } from '@/src/db';
import type { Goal, Profile } from '@/src/domain/types';

interface ProfileRow {
  id: number;
  name: string;
  bodyweight_kg: number;
  height_cm: number | null;
  goal: string;
  weekly_target: number;
  created_at: string;
  updated_at: string;
}

export interface ProfileInput {
  name: string;
  bodyweightKg: number;
  heightCm: number | null;
  goal: Goal;
  weeklyTarget: number;
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    bodyweightKg: row.bodyweight_kg,
    heightCm: row.height_cm,
    goal: row.goal as Goal,
    weeklyTarget: row.weekly_target,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getProfile(): Profile | null {
  const row = db.getFirstSync<ProfileRow>('SELECT * FROM profiles WHERE id = 1');
  return row ? mapProfile(row) : null;
}

export function saveProfile(input: ProfileInput): Profile {
  const now = new Date().toISOString();

  db.runSync(
    `INSERT INTO profiles
       (id, name, bodyweight_kg, height_cm, goal, weekly_target, created_at, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       bodyweight_kg = excluded.bodyweight_kg,
       height_cm = excluded.height_cm,
       goal = excluded.goal,
       weekly_target = excluded.weekly_target,
       updated_at = excluded.updated_at`,
    [
      input.name.trim(),
      input.bodyweightKg,
      input.heightCm,
      input.goal,
      input.weeklyTarget,
      now,
      now,
    ],
  );

  const profile = getProfile();
  if (!profile) {
    throw new Error('Não foi possível guardar o perfil.');
  }
  return profile;
}

/** Apaga o perfil e todo o histórico local. A biblioteca de exercícios mantém-se. */
export function clearAllData() {
  db.withTransactionSync(() => {
    db.runSync('DELETE FROM workout_sets');
    db.runSync('DELETE FROM session_exercises');
    db.runSync('DELETE FROM workout_sessions');
    db.runSync('DELETE FROM nutrition_entries');
    db.runSync('DELETE FROM profiles');
  });
}
