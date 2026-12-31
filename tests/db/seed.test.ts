import { describe, expect, it } from 'vitest';

import { SEED_EXERCISES } from '../../src/db/seed';
import { MUSCLE_GROUPS } from '../../src/domain/muscles';
import { EQUIPMENT_LABELS } from '../../src/domain/catalog';

const VALID_GROUPS = new Set(MUSCLE_GROUPS.map((muscle) => muscle.id));
const VALID_EQUIPMENT = new Set(Object.keys(EQUIPMENT_LABELS));

describe('catálogo seed', () => {
  it('tem ids e nomes únicos', () => {
    const ids = new Set(SEED_EXERCISES.map((exercise) => exercise.id));
    const names = new Set(SEED_EXERCISES.map((exercise) => exercise.name));

    expect(ids.size).toBe(SEED_EXERCISES.length);
    expect(names.size).toBe(SEED_EXERCISES.length);
  });

  it('tem pelo menos 100 exercícios de ginásio', () => {
    expect(SEED_EXERCISES.length).toBeGreaterThanOrEqual(100);
  });

  it('só usa grupos musculares e equipamento válidos', () => {
    for (const exercise of SEED_EXERCISES) {
      expect(VALID_GROUPS.has(exercise.muscleGroup), exercise.id).toBe(true);
      expect(VALID_EQUIPMENT.has(exercise.equipment), exercise.id).toBe(true);
    }
  });

  it('preenche sempre nome inglês e nome pt-PT', () => {
    for (const exercise of SEED_EXERCISES) {
      expect(exercise.name.trim().length, exercise.id).toBeGreaterThan(2);
      expect(exercise.nameEn.trim().length, exercise.id).toBeGreaterThan(2);
    }
  });

  it('mantém os ids antigos para não quebrar histórico', () => {
    const ids = new Set(SEED_EXERCISES.map((exercise) => exercise.id));
    const legacy = [
      'supino-reto',
      'supino-inclinado',
      'supino-halteres',
      'crucifixo',
      'peck-deck',
      'flexoes',
      'barra-fixa',
      'lat-pulldown',
      'remada-barra',
      'remada-cavalo',
      'remada-sentado',
      'remada-unilateral',
      'pullover',
      'face-pull',
      'hiperextensao',
      'encolhimento-barra',
      'press-militar',
      'desenvolvimento-halteres',
      'elevacao-lateral',
      'elevacao-frontal',
      'curl-barra',
      'curl-halteres',
      'curl-martelo',
      'triceps-corda',
      'triceps-testa',
      'triceps-frances',
      'mergulho',
      'agachamento',
      'leg-press',
      'extensao-pernas',
      'flexao-pernas',
      'afundo',
      'stiff',
      'levantamento-terra',
      'gemeos',
      'hip-thrust',
      'glute-bridge',
      'prancha',
      'crunch',
      'elevacao-pernas',
      'ab-wheel',
    ];

    for (const id of legacy) {
      expect(ids.has(id), id).toBe(true);
    }
  });

  it('cobre todos os grupos musculares', () => {
    for (const muscle of MUSCLE_GROUPS) {
      const count = SEED_EXERCISES.filter((exercise) => exercise.muscleGroup === muscle.id).length;
      expect(count, muscle.id).toBeGreaterThanOrEqual(5);
    }
  });
});
