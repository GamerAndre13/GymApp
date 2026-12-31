import { describe, expect, it } from 'vitest';

import { db, initDb } from '../../src/db';
import { SCHEMA_V1 } from '../../src/db/schema';
import { SEED_EXERCISES } from '../../src/db/seed';
import { resetTestDatabase } from '../mocks/expo-sqlite';

describe('migrações', () => {
  it('é idempotente: correr initDb outra vez não duplica nem falha', () => {
    resetTestDatabase();
    initDb();
    initDb();

    const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
    const exercises = db.getFirstSync<{ total: number }>('SELECT COUNT(*) AS total FROM exercises');

    expect(version?.user_version).toBe(3);
    expect(exercises?.total).toBe(SEED_EXERCISES.length);
  });

  it('atualiza uma base de dados v1 e preenche a meta semanal dos treinos antigos', () => {
    resetTestDatabase();

    db.execSync(SCHEMA_V1);
    db.execSync(`
      INSERT INTO profiles
        (id, name, bodyweight_kg, height_cm, goal, weekly_target, created_at, updated_at)
      VALUES (1, 'André', 80, 180, 'maintain', 4, '2026-01-01T10:00:00Z', '2026-01-01T10:00:00Z');

      INSERT INTO workout_sessions (id, started_at, finished_at, xp_awarded)
      VALUES ('antigo', '2026-01-01T10:00:00Z', '2026-01-01T11:00:00Z', 100);
    `);
    db.execSync('PRAGMA user_version = 1');

    initDb();

    const session = db.getFirstSync<{ weekly_target: number | null }>(
      'SELECT weekly_target FROM workout_sessions WHERE id = ?',
      ['antigo'],
    );
    const version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version');
    const exercises = db.getFirstSync<{ total: number }>('SELECT COUNT(*) AS total FROM exercises');

    expect(session?.weekly_target).toBe(4);
    expect(version?.user_version).toBe(3);
    expect(exercises?.total).toBe(SEED_EXERCISES.length);
  });

  it('preenche name_en/equipment do catálogo em bases antigas sem tocar em exercícios customizados', () => {
    resetTestDatabase();

    db.execSync(SCHEMA_V1);
    db.execSync(
      `INSERT INTO exercises (id, name, muscle_group, is_compound, is_custom)
       VALUES ('supino-reto', 'Nome antigo', 'chest', 0, 0),
              ('meu-exercicio', 'Exercício meu', 'core', 0, 1);`,
    );
    db.execSync('PRAGMA user_version = 1');

    initDb();

    const seeded = db.getFirstSync<{
      name: string;
      name_en: string | null;
      equipment: string;
      is_compound: number;
    }>('SELECT name, name_en, equipment, is_compound FROM exercises WHERE id = ?', ['supino-reto']);
    const custom = db.getFirstSync<{ name: string; name_en: string | null; equipment: string }>(
      'SELECT name, name_en, equipment FROM exercises WHERE id = ?',
      ['meu-exercicio'],
    );

    expect(seeded?.name).toBe('Supino reto com barra');
    expect(seeded?.name_en).toBe('Barbell bench press');
    expect(seeded?.equipment).toBe('barra');
    expect(seeded?.is_compound).toBe(1);
    expect(custom?.name).toBe('Exercício meu');
    expect(custom?.name_en).toBeNull();
    expect(custom?.equipment).toBe('outro');
  });
});
