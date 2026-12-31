import * as Crypto from 'expo-crypto';

import { db } from '@/src/db';
import type { MealType, NutritionEntry } from '@/src/domain/types';

interface NutritionRow {
  id: string;
  date: string;
  meal_type: string;
  name: string;
  calories: number;
  protein_g: number;
  created_at: string;
}

export interface NutritionTotals {
  calories: number;
  proteinG: number;
}

export interface NutritionInput {
  date: string;
  mealType: MealType;
  name: string;
  calories: number;
  proteinG: number;
}

function mapEntry(row: NutritionRow): NutritionEntry {
  return {
    id: row.id,
    date: row.date,
    mealType: row.meal_type as MealType,
    name: row.name,
    calories: row.calories,
    proteinG: row.protein_g,
    createdAt: row.created_at,
  };
}

export function getNutritionForDate(date: string): NutritionEntry[] {
  return db
    .getAllSync<NutritionRow>(
      'SELECT * FROM nutrition_entries WHERE date = ? ORDER BY created_at ASC',
      [date],
    )
    .map(mapEntry);
}

export function getNutritionTotals(date: string): NutritionTotals {
  const row = db.getFirstSync<{ calories: number; protein: number }>(
    `SELECT COALESCE(SUM(calories), 0) AS calories, COALESCE(SUM(protein_g), 0) AS protein
     FROM nutrition_entries WHERE date = ?`,
    [date],
  );

  return {
    calories: Math.round(row?.calories ?? 0),
    proteinG: Math.round(row?.protein ?? 0),
  };
}

export function addNutritionEntry(input: NutritionInput): string {
  const id = Crypto.randomUUID();

  db.runSync(
    `INSERT INTO nutrition_entries (id, date, meal_type, name, calories, protein_g, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.date,
      input.mealType,
      input.name.trim(),
      Math.max(0, Math.round(input.calories)),
      Math.max(0, input.proteinG),
      new Date().toISOString(),
    ],
  );

  return id;
}

export function deleteNutritionEntry(id: string) {
  db.runSync('DELETE FROM nutrition_entries WHERE id = ?', [id]);
}
