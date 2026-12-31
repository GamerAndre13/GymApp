import type { Goal, MealType } from './types';

export interface GoalMeta {
  id: Goal;
  label: string;
  short: string;
}

export const GOALS: GoalMeta[] = [
  { id: 'cut', label: 'Perder gordura', short: 'CUT' },
  { id: 'maintain', label: 'Manter', short: 'MANTER' },
  { id: 'bulk', label: 'Ganhar massa', short: 'BULK' },
];

export interface NutritionTargets {
  calories: number;
  proteinG: number;
}

/**
 * Estimativas simples por kg de peso corporal. Não é aconselhamento médico.
 * Ajustar aqui se quisermos metas mais finas (altura, idade, atividade).
 */
export function nutritionTargets(weightKg: number, goal: Goal): NutritionTargets {
  const factors: Record<Goal, { kcal: number; protein: number }> = {
    cut: { kcal: 26, protein: 2.0 },
    maintain: { kcal: 31, protein: 1.8 },
    bulk: { kcal: 35, protein: 1.8 },
  };

  const factor = factors[goal];
  const safeWeight = Math.max(30, weightKg);

  return {
    calories: Math.round((safeWeight * factor.kcal) / 10) * 10,
    proteinG: Math.round(safeWeight * factor.protein),
  };
}

export interface MealTypeMeta {
  id: MealType;
  label: string;
  icon: 'cafe-outline' | 'restaurant-outline' | 'moon-outline' | 'ice-cream-outline';
}

export const MEAL_TYPES: MealTypeMeta[] = [
  { id: 'breakfast', label: 'Pequeno-almoço', icon: 'cafe-outline' },
  { id: 'lunch', label: 'Almoço', icon: 'restaurant-outline' },
  { id: 'dinner', label: 'Jantar', icon: 'moon-outline' },
  { id: 'snack', label: 'Snack', icon: 'ice-cream-outline' },
];

export function mealLabel(id: MealType): string {
  return MEAL_TYPES.find((meal) => meal.id === id)?.label ?? id;
}
