import type { Equipment, Exercise, MuscleGroup } from './types';

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barra: 'Barra',
  halteres: 'Halteres',
  maquina: 'Máquina',
  cabo: 'Polia',
  'peso-corporal': 'Peso corporal',
  kettlebell: 'Kettlebell',
  elastico: 'Elástico',
  outro: 'Outro',
};

export function equipmentLabel(equipment: Equipment): string {
  return EQUIPMENT_LABELS[equipment] ?? EQUIPMENT_LABELS.outro;
}

/** Minúsculas e sem acentos, para comparar pesquisa com nomes pt-PT. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Pesquisa tolerante: cada palavra escrita tem de aparecer no nome pt-PT, no
 * nome inglês ou no equipamento. Assim "supino halteres" encontra o exercício
 * mesmo com a ordem trocada, e "bench" funciona como sinónimo.
 */
export function matchesExerciseQuery(exercise: Exercise, query: string): boolean {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = normalizeText(
    [exercise.name, exercise.nameEn ?? '', equipmentLabel(exercise.equipment)].join(' '),
  );

  return tokens.every((token) => haystack.includes(token));
}

export function filterExercises(
  exercises: Exercise[],
  options: { query?: string; equipment?: Equipment | 'all'; muscleGroup?: MuscleGroup | 'all' } = {},
): Exercise[] {
  const { query = '', equipment = 'all', muscleGroup = 'all' } = options;
  return exercises.filter((exercise) => {
    if (equipment !== 'all' && exercise.equipment !== equipment) return false;
    if (muscleGroup !== 'all' && exercise.muscleGroup !== muscleGroup) return false;
    return matchesExerciseQuery(exercise, query);
  });
}
