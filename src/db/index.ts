import { openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';

import { SCHEMA_V1 } from './schema';
import { SEED_EXERCISES } from './seed';

export const db = openDatabaseSync('gymapp.db');

const MIGRATIONS: ((database: SQLiteDatabase) => void)[] = [
  (database) => {
    database.execSync(SCHEMA_V1);
  },
  // v2: guardar a meta semanal em cada treino terminado. O bónus de uma semana
  // fechada passa a usar a meta registada no último treino dessa semana, em vez
  // da meta atual do perfil. Assim mudar a meta não reescreve o passado.
  (database) => {
    database.execSync('ALTER TABLE workout_sessions ADD COLUMN weekly_target INTEGER;');
    database.execSync(`
      UPDATE workout_sessions
      SET weekly_target = COALESCE((SELECT weekly_target FROM profiles WHERE id = 1), 3)
      WHERE finished_at IS NOT NULL AND weekly_target IS NULL;
    `);
  },
  // v3: metadados do catálogo curado de exercícios. `name_en` serve só para
  // pesquisa (nunca é mostrado como nome principal) e `equipment` permite
  // filtrar/identificar o material na UI. Instalações antigas recebem os valores
  // pelo seed idempotente que corre a seguir às migrações.
  (database) => {
    database.execSync('ALTER TABLE exercises ADD COLUMN name_en TEXT;');
    database.execSync(
      "ALTER TABLE exercises ADD COLUMN equipment TEXT NOT NULL DEFAULT 'outro';",
    );
  },
];

function seedExercises(database: SQLiteDatabase) {
  database.withTransactionSync(() => {
    for (const exercise of SEED_EXERCISES) {
      // Upsert: instalações antigas recebem os metadados novos sem perder
      // exercícios customizados nem o histórico (os ids mantêm-se estáveis).
      database.runSync(
        `INSERT INTO exercises (id, name, name_en, muscle_group, equipment, is_compound, is_custom)
         VALUES (?, ?, ?, ?, ?, ?, 0)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           name_en = excluded.name_en,
           muscle_group = excluded.muscle_group,
           equipment = excluded.equipment,
           is_compound = excluded.is_compound`,
        [
          exercise.id,
          exercise.name,
          exercise.nameEn,
          exercise.muscleGroup,
          exercise.equipment,
          exercise.compound ? 1 : 0,
        ],
      );
    }
  });
}

/**
 * Chamado uma vez no arranque (root layout). Idempotente.
 * Migrações novas: acrescentar à lista e nunca editar uma migração já publicada.
 */
export function initDb() {
  db.execSync('PRAGMA journal_mode = WAL;');
  db.execSync('PRAGMA foreign_keys = ON;');

  const row = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (let index = currentVersion; index < MIGRATIONS.length; index += 1) {
    const migration = MIGRATIONS[index];
    db.withTransactionSync(() => {
      migration(db);
    });
    db.execSync(`PRAGMA user_version = ${index + 1}`);
  }

  seedExercises(db);
}
