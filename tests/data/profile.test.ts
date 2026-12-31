import { beforeEach, describe, expect, it } from 'vitest';

import { clearAllData, getProfile, saveProfile } from '../../src/data/profile';
import { getExercises, getWorkoutStats } from '../../src/data/workouts';
import { SEED_EXERCISES } from '../../src/db/seed';
import { createProfile, freshDb } from '../helpers/db';

beforeEach(freshDb);

describe('perfil', () => {
  it('começa vazio e guarda um único perfil local', () => {
    expect(getProfile()).toBeNull();

    const profile = createProfile({ name: '  André  ' });

    expect(profile.id).toBe(1);
    expect(profile.name).toBe('André');
    expect(profile.bodyweightKg).toBe(80);
    expect(profile.heightCm).toBe(180);
    expect(profile.goal).toBe('maintain');
    expect(profile.weeklyTarget).toBe(3);
    expect(getProfile()?.name).toBe('André');
  });

  it('atualiza o mesmo perfil em vez de criar outro', () => {
    createProfile();
    const updated = saveProfile({
      name: 'André Silva',
      bodyweightKg: 82.5,
      heightCm: null,
      goal: 'cut',
      weeklyTarget: 4,
    });

    expect(updated.id).toBe(1);
    expect(updated.name).toBe('André Silva');
    expect(updated.bodyweightKg).toBe(82.5);
    expect(updated.heightCm).toBeNull();
    expect(updated.goal).toBe('cut');
    expect(updated.weeklyTarget).toBe(4);
  });

  it('expõe os metadados do catálogo já mapeados', () => {
    const bench = getExercises().find((exercise) => exercise.id === 'supino-reto');

    expect(bench).toMatchObject({
      name: 'Supino reto com barra',
      nameEn: 'Barbell bench press',
      muscleGroup: 'chest',
      equipment: 'barra',
      isCompound: true,
      isCustom: false,
    });
  });

  it('apaga perfil e histórico mas mantém a biblioteca de exercícios', () => {
    createProfile();
    expect(getExercises()).toHaveLength(SEED_EXERCISES.length);

    clearAllData();

    expect(getProfile()).toBeNull();
    expect(getExercises()).toHaveLength(SEED_EXERCISES.length);
    expect(getWorkoutStats().totalSessions).toBe(0);
    expect(getWorkoutStats().totalXp).toBe(0);
  });
});
