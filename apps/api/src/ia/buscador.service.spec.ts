import { BuscadorService } from './buscador.service';
import { CatalogsService } from './catalogs.service';
import { NormalizerService } from './normalizer.service';
import { PrismaService } from '../prisma/prisma.service';
import { TipoPrograma } from '@prisma/client';

describe('BuscadorService', () => {
  const prisma = {
    programa: {
      findMany: jest.fn().mockResolvedValue([
        {
          id: 1n,
          nombre: 'Programa de Pavimentacion Urbana',
          descripcion: 'Apoyo para calles y banquetas',
          tipo: TipoPrograma.FEDERAL,
          montoMaximo: 1000000,
          vigenciaFin: new Date('2026-12-31'),
          dependencia: { id: 1, nombre: 'SEDATU', siglas: 'SEDATU', nivel: 'FEDERAL' },
          vigenciaInicio: new Date('2026-01-01'),
          categorias: [{ categoriaId: 1, categoria: { nombre: 'Infraestructura' } }],
        },
      ]),
    },
  } as unknown as PrismaService;

  const catalogs = {
    load: jest.fn().mockResolvedValue(undefined),
    getCatalogos: jest.fn().mockReturnValue([
      { categoriaId: 1, categoriaNombre: 'Infraestructura', terminos: ['pavimento', 'calle', 'banqueta'] },
    ]),
  } as unknown as CatalogsService;

  const service = new BuscadorService(prisma, new NormalizerService(), catalogs);

  it('retorna programas ordenados por compatibilidad', async () => {
    const result = await service.buscar('necesitamos pavimentar la calle principal del centro');
    expect(result.resultados.length).toBeGreaterThan(0);
    expect(result.resultados[0].programaId).toBe('1');
    // Una coincidencia clara de categoria debe producir compatibilidad significativa,
    // no un puntaje diluido por la longitud de la consulta.
    expect(result.resultados[0].porcentaje).toBeGreaterThanOrEqual(50);
  });
});
