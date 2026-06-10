import { ClasificadorReportesService } from './clasificador-reportes.service';
import { CatalogsService } from './catalogs.service';
import { NormalizerService } from './normalizer.service';

describe('ClasificadorReportesService', () => {
  const catalogs = {
    load: jest.fn().mockResolvedValue(undefined),
    getCatalogos: jest.fn().mockReturnValue([
      { categoriaId: 1, categoriaNombre: 'Salud', terminos: ['hospital', 'clinica', 'salud'] },
      { categoriaId: 2, categoriaNombre: 'Educacion', terminos: ['escuela', 'aula', 'educacion'] },
    ]),
  } as unknown as CatalogsService;

  const service = new ClasificadorReportesService(new NormalizerService(), catalogs);

  it('clasifica categoria salud', async () => {
    const result = await service.clasificar('urgente falla en el hospital municipal');
    expect(result.categoriaId).toBe(1);
    expect(result.prioridad).toBeLessThanOrEqual(3);
  });

  it('asigna prioridad alta por emergencia', async () => {
    const result = await service.clasificar('emergencia por colapso de puente');
    expect(result.prioridad).toBe(1);
  });
});
