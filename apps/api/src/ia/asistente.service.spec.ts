import { AsistenteService } from './asistente.service';
import { CatalogsService } from './catalogs.service';
import { NormalizerService } from './normalizer.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AsistenteService', () => {
  const catalogs = {
    load: jest.fn().mockResolvedValue(undefined),
    getFaq: jest.fn().mockReturnValue([
      {
        id: 1,
        pregunta: 'Como registro una necesidad?',
        respuesta: 'Use el modulo Necesidades.',
        palabrasClave: ['necesidad', 'registrar', 'modulo'],
        tema: 'tramites',
      },
    ]),
  } as unknown as CatalogsService;

  const prisma = {
    configuracionSistema: { findFirst: jest.fn().mockResolvedValue({ asistenteDisponibilidad: 'ACTIVO' }) },
  } as unknown as PrismaService;

  const service = new AsistenteService(prisma, new NormalizerService(), catalogs);

  it('responde FAQ coincidente', async () => {
    const result = await service.responder('como registrar una necesidad municipal');
    expect(result.respuestas[0].respuesta).toContain('Necesidades');
  });

  it('usa fallback sin coincidencias', async () => {
    const result = await service.responder('xyz abc qwerty');
    expect(result.respuestas[0].respuesta).toContain('No encontré');
  });
});
