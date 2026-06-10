import type { EstatusExpediente, EstatusNecesidad, IndicadorRiesgo, Prioridad } from '@/types';
import { RIESGO_COLORS } from '@/config/brand';

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return '—';
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(new Date(value));
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return '—';
  return `${value.toFixed(1)}%`;
}

export function riesgoColor(riesgo?: IndicadorRiesgo | null): string {
  if (riesgo && RIESGO_COLORS[riesgo]) return RIESGO_COLORS[riesgo];
  return '#a0aec0';
}

export const NECESIDAD_ESTATUS_LABELS: Record<EstatusNecesidad, string> = {
  IDENTIFICADA: 'Identificada',
  EN_ANALISIS: 'En analisis',
  PROGRAMA_SUGERIDO: 'Programa sugerido',
  EN_GESTION: 'En gestion',
  ATENDIDA: 'Atendida',
};

export const EXPEDIENTE_ESTATUS_LABELS: Record<EstatusExpediente, string> = {
  EN_INTEGRACION: 'En integracion',
  LISTO_PARA_ENVIO: 'Listo para envio',
  EN_REVISION_ESTATAL: 'En revision estatal',
  APROBADO: 'Aprobado',
  OBSERVADO: 'Observado',
};

export const PRIORIDAD_VARIANT: Record<Prioridad, 'default' | 'secondary' | 'destructive'> = {
  BAJA: 'secondary',
  MEDIA: 'default',
  ALTA: 'destructive',
};

export function compatibilidadColor(pct: number): string {
  if (pct >= 70) return RIESGO_COLORS.VERDE;
  if (pct >= 40) return RIESGO_COLORS.AMBAR;
  return RIESGO_COLORS.ROJO;
}
