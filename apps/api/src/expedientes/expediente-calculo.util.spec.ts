import { EstadoDocumento, IndicadorRiesgo } from '@prisma/client';
import {
  calcularIndicadorRiesgo,
  calcularPorcentajeAvance,
} from './expediente-calculo.util';

describe('expediente-calculo', () => {
  it('calcula porcentaje de avance', () => {
    const pct = calcularPorcentajeAvance(
      [
        { id: 1n, obligatorio: true },
        { id: 2n, obligatorio: true },
      ],
      [
        { documentoRequeridoId: 1n, estado: EstadoDocumento.VALIDADO },
        { documentoRequeridoId: 2n, estado: EstadoDocumento.CARGADO },
      ],
    );
    expect(pct).toBe(50);
  });

  it('indicador verde con avance alto', () => {
    expect(
      calcularIndicadorRiesgo(80, new Date(), 15),
    ).toBe(IndicadorRiesgo.VERDE);
  });

  it('indicador rojo con avance bajo', () => {
    expect(
      calcularIndicadorRiesgo(10, new Date(), 15),
    ).toBe(IndicadorRiesgo.ROJO);
  });

  it('indicador rojo si estancado', () => {
    const hace20Dias = new Date(Date.now() - 20 * 24 * 60 * 60 * 1000);
    expect(calcularIndicadorRiesgo(70, hace20Dias, 15)).toBe(IndicadorRiesgo.ROJO);
  });
});
