import { describe, expect, it } from 'vitest';

import { RANKS, getRank, getRankProgress } from '../../src/domain/ranks';

describe('ranks', () => {
  it('tem 10 ranks com limiares crescentes', () => {
    expect(RANKS).toHaveLength(10);
    for (let index = 1; index < RANKS.length; index += 1) {
      expect(RANKS[index].minXp).toBeGreaterThan(RANKS[index - 1].minXp);
    }
  });

  it('entra em cada rank exatamente no limiar', () => {
    for (const rank of RANKS) {
      expect(getRank(rank.minXp).id).toBe(rank.id);
    }
  });

  it('fica no rank anterior um XP antes do limiar', () => {
    for (let index = 1; index < RANKS.length; index += 1) {
      expect(getRank(RANKS[index].minXp - 1).id).toBe(RANKS[index - 1].id);
    }
  });

  it('não passa do último rank', () => {
    expect(getRank(999999).id).toBe('titan');
  });

  it('calcula o progresso dentro do rank', () => {
    const progress = getRankProgress(300);

    expect(progress.current.id).toBe('challenger');
    expect(progress.next?.id).toBe('contender');
    expect(progress.xpInto).toBe(150);
    expect(progress.xpToNext).toBe(150);
    expect(progress.progress).toBeCloseTo(0.5);
  });

  it('no rank máximo está a 100%', () => {
    const progress = getRankProgress(RANKS[RANKS.length - 1].minXp);

    expect(progress.next).toBeNull();
    expect(progress.progress).toBe(1);
    expect(progress.xpToNext).toBe(0);
  });
});
