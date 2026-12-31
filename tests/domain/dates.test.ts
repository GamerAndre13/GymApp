import { describe, expect, it } from 'vitest';

import {
  addDays,
  dateKey,
  formatDuration,
  formatElapsed,
  formatKg,
  greeting,
  startOfWeek,
} from '../../src/domain/dates';

describe('semanas', () => {
  it('começa à segunda-feira às 00:00 locais', () => {
    // 7 de janeiro de 2026 é uma quarta-feira.
    const monday = startOfWeek(new Date(2026, 0, 7, 15, 30));

    expect(monday.getDay()).toBe(1);
    expect(monday.getHours()).toBe(0);
    expect(monday.getMinutes()).toBe(0);
    expect(dateKey(monday)).toBe('2026-01-05');
  });

  it('num domingo recua para a segunda anterior', () => {
    const monday = startOfWeek(new Date(2026, 0, 11, 23, 59));
    expect(dateKey(monday)).toBe('2026-01-05');
  });

  it('numa segunda mantém o próprio dia', () => {
    const monday = startOfWeek(new Date(2026, 0, 5, 8, 0));
    expect(dateKey(monday)).toBe('2026-01-05');
  });

  it('addDays atravessa meses e anos', () => {
    expect(dateKey(addDays(new Date(2026, 0, 31, 12), 1))).toBe('2026-02-01');
    expect(dateKey(addDays(new Date(2025, 11, 31, 12), 1))).toBe('2026-01-01');
  });
});

describe('dateKey', () => {
  it('preenche mês e dia com zero', () => {
    expect(dateKey(new Date(2026, 2, 9))).toBe('2026-03-09');
  });
});

describe('formatação', () => {
  it('formata tempo decorrido', () => {
    expect(formatElapsed(0)).toBe('00:00');
    expect(formatElapsed(65_000)).toBe('01:05');
    expect(formatElapsed(3_661_000)).toBe('1:01:01');
  });

  it('formata duração em minutos/horas', () => {
    expect(formatDuration('2026-01-01T10:00:00.000Z', '2026-01-01T10:45:00.000Z')).toBe('45 min');
    expect(formatDuration('2026-01-01T10:00:00.000Z', '2026-01-01T11:30:00.000Z')).toBe('1h 30m');
    expect(formatDuration('2026-01-01T10:00:00.000Z', '2026-01-01T12:00:00.000Z')).toBe('2h');
  });

  it('formata kg e toneladas com vírgula', () => {
    expect(formatKg(0)).toBe('0 kg');
    expect(formatKg(999)).toBe('999 kg');
    expect(formatKg(1000)).toBe('1,0 t');
    expect(formatKg(1500)).toBe('1,5 t');
  });

  it('cumprimenta consoante a hora', () => {
    expect(greeting(new Date(2026, 0, 5, 3))).toBe('Boa noite');
    expect(greeting(new Date(2026, 0, 5, 8))).toBe('Bom dia');
    expect(greeting(new Date(2026, 0, 5, 15))).toBe('Boa tarde');
    expect(greeting(new Date(2026, 0, 5, 22))).toBe('Boa noite');
  });
});
