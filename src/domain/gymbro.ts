/**
 * O GymBro é um rival local (bot) para dar um alvo semanal.
 * Não há servidor nem outro utilizador real nesta versão.
 */
export function gymBroWeeklyTarget(lastWeekVolumeKg: number, weeklyTarget: number): number {
  const base =
    lastWeekVolumeKg > 0
      ? lastWeekVolumeKg * 0.9
      : Math.max(3000, weeklyTarget * 1500);

  return Math.max(1000, Math.round(base / 100) * 100);
}

export type DuelStatus = 'ahead' | 'behind' | 'even';

export function duelStatus(userVolumeKg: number, targetKg: number): DuelStatus {
  const diff = userVolumeKg - targetKg;
  if (Math.abs(diff) < targetKg * 0.03) {
    return 'even';
  }
  return diff > 0 ? 'ahead' : 'behind';
}
