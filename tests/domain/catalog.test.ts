import { describe, expect, it } from 'vitest';

import {
  EQUIPMENT_LABELS,
  equipmentLabel,
  filterExercises,
  matchesExerciseQuery,
  normalizeText,
} from '../../src/domain/catalog';
import type { Exercise } from '../../src/domain/types';

const bench: Exercise = {
  id: 'supino-reto',
  name: 'Supino reto com barra',
  nameEn: 'Barbell bench press',
  muscleGroup: 'chest',
  equipment: 'barra',
  isCompound: true,
  isCustom: false,
};

const lateral: Exercise = {
  id: 'elevacao-lateral',
  name: 'Elevação lateral',
  nameEn: 'Dumbbell lateral raise',
  muscleGroup: 'shoulders',
  equipment: 'halteres',
  isCompound: false,
  isCustom: false,
};

const flexoes: Exercise = {
  id: 'flexoes',
  name: 'Flexões',
  nameEn: 'Push-up',
  muscleGroup: 'chest',
  equipment: 'peso-corporal',
  isCompound: true,
  isCustom: false,
};

describe('pesquisa do catálogo', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(normalizeText('Flexões')).toBe('flexoes');
    expect(matchesExerciseQuery(flexoes, 'FLEXOES')).toBe(true);
    expect(matchesExerciseQuery(lateral, 'elevacao')).toBe(true);
  });

  it('encontra pelo nome em inglês', () => {
    expect(matchesExerciseQuery(bench, 'bench')).toBe(true);
    expect(matchesExerciseQuery(lateral, 'lateral raise')).toBe(true);
  });

  it('aceita palavras por qualquer ordem', () => {
    expect(matchesExerciseQuery(bench, 'barra supino')).toBe(true);
    expect(matchesExerciseQuery(bench, 'supino barra reto')).toBe(true);
    expect(matchesExerciseQuery(bench, 'supino halteres')).toBe(false);
  });

  it('encontra pelo equipamento', () => {
    expect(matchesExerciseQuery(lateral, 'halteres')).toBe(true);
    expect(matchesExerciseQuery(flexoes, 'peso corporal')).toBe(true);
  });

  it('devolve tudo com pesquisa vazia', () => {
    expect(matchesExerciseQuery(bench, '   ')).toBe(true);
  });
});

describe('filtro do catálogo', () => {
  const all = [bench, lateral, flexoes];

  it('combina grupo muscular e pesquisa', () => {
    expect(filterExercises(all, { query: 'supino' })).toEqual([bench]);
    expect(filterExercises(all, { query: 'halteres', equipment: 'halteres' })).toEqual([lateral]);
    expect(filterExercises(all, { query: 'halteres', equipment: 'barra' })).toEqual([]);
    expect(filterExercises(all, { muscleGroup: 'chest' })).toEqual([bench, flexoes]);
    expect(filterExercises(all, { muscleGroup: 'shoulders', query: 'barra' })).toEqual([]);
  });
});

describe('etiquetas de equipamento', () => {
  it('tem etiqueta pt-PT para todos os tipos', () => {
    for (const [id, label] of Object.entries(EQUIPMENT_LABELS)) {
      expect(label.trim().length, id).toBeGreaterThan(0);
    }
    expect(equipmentLabel('cabo')).toBe('Polia');
    expect(equipmentLabel('outro')).toBe('Outro');
  });
});
