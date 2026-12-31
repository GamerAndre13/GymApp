import { describe, expect, it } from 'vitest';

import { duelStatus, gymBroWeeklyTarget } from '../../src/domain/gymbro';

describe('gymBroWeeklyTarget', () => {
  it('sem histórico usa um alvo mínimo por treino', () => {
    expect(gymBroWeeklyTarget(0, 2)).toBe(3000);
    expect(gymBroWeeklyTarget(0, 3)).toBe(4500);
  });

  it('com histórico fica em 90% da semana anterior, arredondado à centena', () => {
    expect(gymBroWeeklyTarget(5000, 3)).toBe(4500);
    expect(gymBroWeeklyTarget(4444, 3)).toBe(4000);
  });

  it('nunca desce abaixo de 1000 kg', () => {
    expect(gymBroWeeklyTarget(500, 3)).toBe(1000);
  });
});

describe('duelStatus', () => {
  it('considera empate dentro de 3%', () => {
    expect(duelStatus(1000, 1000)).toBe('even');
    expect(duelStatus(980, 1000)).toBe('even');
  });

  it('marca frente ou atrás fora da margem', () => {
    expect(duelStatus(1030, 1000)).toBe('ahead');
    expect(duelStatus(970, 1000)).toBe('behind');
  });
});
