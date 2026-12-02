/**
 * Reglas de negocio de las notas: funciones PURAS (sin BD, sin HTTP, sin `new Date()` oculto).
 * La fecha actual llega como parámetro para que las pruebas sean deterministas.
 */

export type Urgencia = 'SIN_FECHA' | 'VENCIDA' | 'URGENTE' | 'NORMAL';

/** RN-02: una nota es urgente si vence en este número de días o menos. */
export const DIAS_PARA_URGENTE = 2;

const DIA_MS = 86_400_000;

/** RN-01: el título se guarda sin espacios sobrantes (para comparar duplicados). */
export function normalizarTitulo(titulo: string): string {
  return titulo.trim().replace(/\s+/g, ' ');
}

/** RN-02: urgencia según los días que faltan para la fecha límite. */
export function calcularUrgencia(fechaLimite: Date | null, hoy: Date): Urgencia {
  if (!fechaLimite) return 'SIN_FECHA';
  const diasRestantes = Math.ceil((fechaLimite.getTime() - hoy.getTime()) / DIA_MS);
  if (diasRestantes < 0) return 'VENCIDA';
  if (diasRestantes <= DIAS_PARA_URGENTE) return 'URGENTE';
  return 'NORMAL';
}

/** RN-03: una nota archivada no se edita ni se vuelve a archivar. */
export function puedeModificarse(nota: { archivada: boolean }): boolean {
  return !nota.archivada;
}
