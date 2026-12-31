export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'legs'
  | 'glutes'
  | 'core';

export type Equipment =
  | 'barra'
  | 'halteres'
  | 'maquina'
  | 'cabo'
  | 'peso-corporal'
  | 'kettlebell'
  | 'elastico'
  | 'outro';

export type Goal = 'cut' | 'maintain' | 'bulk';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Profile {
  id: number;
  name: string;
  bodyweightKg: number;
  heightCm: number | null;
  goal: Goal;
  weeklyTarget: number;
  createdAt: string;
  updatedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  /** Nome em inglês, usado apenas para pesquisa. */
  nameEn: string | null;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  isCompound: boolean;
  isCustom: boolean;
}

export interface WorkoutSession {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  totalVolumeKg: number;
  xpAwarded: number;
  prCount: number;
  rankBefore: string | null;
  note: string | null;
  /** Meta semanal em vigor quando o treino terminou (snapshot). */
  weeklyTarget: number | null;
}

export interface WorkoutSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  setNumber: number;
  weightKg: number;
  reps: number;
  createdAt: string;
}

export interface NutritionEntry {
  id: string;
  date: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG: number;
  createdAt: string;
}
