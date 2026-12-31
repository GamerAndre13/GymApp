export interface SetForXp {
  exerciseId: string;
  weightKg: number;
  reps: number;
}

export interface PersonalRecord {
  exerciseId: string;
  previousBest: number;
  newBest: number;
}

export interface WorkoutXpResult {
  xp: number;
  volumeKg: number;
  setCount: number;
  prs: PersonalRecord[];
}

/** Epley. Usado apenas para comparar séries entre si, não como 1RM "real". */
export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) {
    return 0;
  }
  return weightKg * (1 + reps / 30);
}

/**
 * Bónus de consistência: percentagem do XP da semana quando a meta de treinos
 * é cumprida. Não retiramos XP por falhar a meta.
 */
export const CONSISTENCY_BONUS_RATE = 0.15;

export function consistencyBonusXp(
  weekXp: number,
  sessionsInWeek: number,
  weeklyTarget: number,
): number {
  if (weekXp <= 0 || weeklyTarget <= 0 || sessionsInWeek < weeklyTarget) {
    return 0;
  }
  return Math.round(weekXp * CONSISTENCY_BONUS_RATE);
}

export function computeWorkoutXp(
  sets: SetForXp[],
  previousBests: Record<string, number>,
): WorkoutXpResult {
  const volumeKg = Math.round(
    sets.reduce((total, set) => total + Math.max(0, set.weightKg) * Math.max(0, set.reps), 0),
  );

  const bestsThisSession = new Map<string, number>();
  for (const set of sets) {
    const oneRm = estimate1RM(set.weightKg, set.reps);
    if (oneRm > (bestsThisSession.get(set.exerciseId) ?? 0)) {
      bestsThisSession.set(set.exerciseId, oneRm);
    }
  }

  const prs: PersonalRecord[] = [];
  for (const [exerciseId, newBest] of bestsThisSession) {
    const previousBest = previousBests[exerciseId] ?? 0;
    if (newBest > previousBest + 0.5) {
      prs.push({ exerciseId, previousBest, newBest: Math.round(newBest * 10) / 10 });
    }
  }

  // Volume é a base; séries premeiam trabalho curto/bodyweight; PRs dão um bónus limitado.
  const xp = Math.max(
    1,
    Math.round(volumeKg / 250) + sets.length * 3 + Math.min(prs.length * 15, 60),
  );

  return { xp, volumeKg, setCount: sets.length, prs };
}
