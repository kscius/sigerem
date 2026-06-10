import { Decimal } from '@prisma/client/runtime/library';
import { Documento, DocumentoRequerido, EstadoDocumento, IndicadorRiesgo } from '@prisma/client';

export function calcularPorcentajeAvance(
  documentosRequeridos: Pick<DocumentoRequerido, 'id' | 'obligatorio'>[],
  documentos: Pick<Documento, 'documentoRequeridoId' | 'estado'>[],
): number {
  const obligatorios = documentosRequeridos.filter((d) => d.obligatorio);
  if (obligatorios.length === 0) return 0;
  const validados = obligatorios.filter((req) =>
    documentos.some(
      (d) => d.documentoRequeridoId === req.id && d.estado === EstadoDocumento.VALIDADO,
    ),
  ).length;
  return Math.round((validados / obligatorios.length) * 10000) / 100;
}

export function calcularIndicadorRiesgo(
  porcentajeAvance: number,
  fechaUltimaActividad: Date,
  plazoEstancadoDias = 15,
): IndicadorRiesgo {
  const diasInactivo = (Date.now() - fechaUltimaActividad.getTime()) / (1000 * 60 * 60 * 24);
  if (porcentajeAvance < 30 || diasInactivo > plazoEstancadoDias) {
    return IndicadorRiesgo.ROJO;
  }
  if (porcentajeAvance <= 60) {
    return IndicadorRiesgo.AMBAR;
  }
  return IndicadorRiesgo.VERDE;
}

export function toDecimalAvance(value: number): Decimal {
  return new Decimal(value);
}
