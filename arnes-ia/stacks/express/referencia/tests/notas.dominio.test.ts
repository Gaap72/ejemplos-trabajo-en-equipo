import { describe, expect, it } from 'vitest';
import {
  calcularUrgencia,
  DIAS_PARA_URGENTE,
  normalizarTitulo,
  puedeModificarse,
} from '../src/modules/notas/notas.dominio';

// Reglas puras: sin BD ni HTTP, con la fecha "hoy" fija para que la prueba sea determinista
const HOY = new Date('2026-11-10T12:00:00.000Z');
const enDias = (dias: number) => new Date(HOY.getTime() + dias * 86_400_000);

describe('RN-01: normalizarTitulo', () => {
  it('quita espacios al inicio, al final y repetidos', () => {
    expect(normalizarTitulo('  Junta   de  equipo ')).toBe('Junta de equipo');
  });
});

describe('RN-02: calcularUrgencia (valores límite)', () => {
  it.each([
    [null, 'SIN_FECHA'],
    [enDias(-1), 'VENCIDA'],
    [enDias(0), 'URGENTE'],
    [enDias(DIAS_PARA_URGENTE), 'URGENTE'],
    [enDias(DIAS_PARA_URGENTE + 1), 'NORMAL'],
  ] as const)('fecha límite %s → %s', (fecha, esperado) => {
    expect(calcularUrgencia(fecha, HOY)).toBe(esperado);
  });
});

describe('RN-03: puedeModificarse', () => {
  it('una nota archivada no se modifica', () => {
    expect(puedeModificarse({ archivada: true })).toBe(false);
    expect(puedeModificarse({ archivada: false })).toBe(true);
  });
});
