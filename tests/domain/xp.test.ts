import { describe, expect, it } from 'vitest';

import {
  CONSISTENCY_BONUS_RATE,
  computeWorkoutXp,
  consistencyBonusXp,
  estimate1RM,
} from '../../src/domain/xp';

describe('estimate1RM', () => {
  it('usa a fórmula de Epley', () => {
    expect(estimate1RM(100, 10)).toBeCloseTo(133.33, 2);
  });

  it('devolve 0 para valores inválidos', () => {
    expect(estimate1RM(0, 10)).toBe(0);
    expect(estimate1RM(100, 0)).toBe(0);
    expect(estimate1RM(-10, 5)).toBe(0);
  });
});

describe('consistencyBonusXp', () => {
  it('dá 15% do XP da semana quando a meta é cumprida', () => {
    expect(CONSISTENCY_BONUS_RATE).toBe(0.15);
    expect(consistencyBonusXp(300, 3, 3)).toBe(45);
  });

  it('arredonda o bónus ao XP inteiro', () => {
    expect(consistencyBonusXp(37, 3, 3)).toBe(6);
  });

  it('não dá bónus abaixo da meta, sem XP ou sem meta', () => {
    expect(consistencyBonusXp(300, 2, 3)).toBe(0);
    expect(consistencyBonusXp(0, 3, 3)).toBe(0);
    expect(consistencyBonusXp(300, 3, 0)).toBe(0);
  });
});

describe('computeWorkoutXp', () => {
  it('um treino sem séries vale o mínimo de 1 XP', () => {
    expect(computeWorkoutXp([], {})).toEqual({ xp: 1, volumeKg: 0, setCount: 0, prs: [] });
  });

  it('soma volume, séries e PR', () => {
    const result = computeWorkoutXp(
      [{ exerciseId: 'supino-reto', weightKg: 100, reps: 10 }],
      {},
    );

    // 1000 kg de volume -> 4 XP; 1 série -> 3 XP; PR -> 15 XP.
    expect(result.xp).toBe(22);
    expect(result.volumeKg).toBe(1000);
    expect(result.setCount).toBe(1);
    expect(result.prs).toHaveLength(1);
    expect(result.prs[0].previousBest).toBe(0);
    expect(result.prs[0].newBest).toBeCloseTo(133.3, 1);
  });

  it('não conta PR quando o melhor anterior é igual ou superior', () => {
    const result = computeWorkoutXp(
      [{ exerciseId: 'supino-reto', weightKg: 100, reps: 10 }],
      { 'supino-reto': 133.33 },
    );

    expect(result.prs).toHaveLength(0);
    expect(result.xp).toBe(7);
  });

  it('limita o bónus de PRs a 60 XP', () => {
    const sets = ['a', 'b', 'c', 'd', 'e'].map((exerciseId) => ({
      exerciseId,
      weightKg: 100,
      reps: 10,
    }));
    const result = computeWorkoutXp(sets, {});

    // 5000 kg -> 20 XP; 5 séries -> 15 XP; 5 PRs -> 75, limitado a 60.
    expect(result.prs).toHaveLength(5);
    expect(result.xp).toBe(95);
  });

  it('arredonda o volume e ignora valores negativos', () => {
    const result = computeWorkoutXp(
      [
        { exerciseId: 'a', weightKg: 2.5, reps: 10 },
        { exerciseId: 'a', weightKg: -10, reps: 5 },
      ],
      {},
    );

    expect(result.volumeKg).toBe(25);
    expect(result.setCount).toBe(2);
  });
});
