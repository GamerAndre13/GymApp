import type { MuscleGroup } from './types';

export interface MuscleMeta {
  id: MuscleGroup;
  label: string;
  short: string;
  color: string;
}

export const MUSCLE_GROUPS: MuscleMeta[] = [
  { id: 'chest', label: 'Peito', short: 'Pei', color: '#F97066' },
  { id: 'back', label: 'Costas', short: 'Cos', color: '#60A5FA' },
  { id: 'shoulders', label: 'Ombros', short: 'Omb', color: '#F2C14E' },
  { id: 'arms', label: 'Braços', short: 'Bra', color: '#A78BFA' },
  { id: 'legs', label: 'Pernas', short: 'Per', color: '#4ADE80' },
  { id: 'glutes', label: 'Glúteos', short: 'Glú', color: '#FB7185' },
  { id: 'core', label: 'Core', short: 'Cor', color: '#38BDF8' },
];

const BY_ID: Record<MuscleGroup, MuscleMeta> = MUSCLE_GROUPS.reduce(
  (acc, muscle) => {
    acc[muscle.id] = muscle;
    return acc;
  },
  {} as Record<MuscleGroup, MuscleMeta>,
);

export function muscleMeta(id: MuscleGroup): MuscleMeta {
  return BY_ID[id] ?? { id, label: id, short: id, color: '#9AA1B2' };
}

export function muscleLabel(id: MuscleGroup): string {
  return muscleMeta(id).label;
}
