import { EstadoDocumento, IndicadorRiesgo } from '@prisma/client';
import { calcularIndicadorRiesgo, calcularPorcentajeAvance } from './expediente-calculo.util';

describe('Expediente calculo', () => {
  it('calcula porcentaje avance con documentos validados', () => {
    const requeridos = [
      { id: 1n, obligatorio: true },
      { id: 2n, obligatorio: true },
    ];
    const docs = [
      { documentoRequeridoId: 1n, estado: EstadoDocumento.VALIDADO },
      { documentoRequeridoId: 2n, estado: EstadoDocumento.CARGADO },
    ];
    expect(calcularPorcentajeAvance(requeridos, docs)).toBe(50);
  });

  it('indicador verde con buen avance reciente', () => {
    const reciente = new Date();
    expect(calcularIndicadorRiesgo(70, reciente, 15)).toBe(IndicadorRiesgo.VERDE);
  });

  it('indicador rojo con bajo avance o estancado', () => {
    const antiguo = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);
    expect(calcularIndicadorRiesgo(20, recienteSafe(), 15)).toBe(IndicadorRiesgo.ROJO);
    expect(calcularIndicadorRiesgo(50, antiguo, 15)).toBe(IndicadorRiesgo.ROJO);
  });

  it('indicador ambar en rango medio', () => {
    expect(calcularIndicadorRiesgo(45, recienteSafe(), 15)).toBe(IndicadorRiesgo.AMBAR);
  });
});

function recienteSafe() {
  return new Date();
}
