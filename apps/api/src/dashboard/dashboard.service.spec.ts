import { Test } from '@nestjs/testing';
import { Rol } from '@prisma/client';
import { DashboardService } from './dashboard.service';
import { PrismaService } from '../prisma/prisma.service';
import { ScopeService } from '../common/scope.service';

describe('DashboardService', () => {
  let service: DashboardService;
  const prisma = {
    municipio: { count: jest.fn().mockResolvedValue(217) },
    programa: { count: jest.fn().mockResolvedValue(12) },
    expediente: {
      count: jest.fn().mockResolvedValue(5),
      groupBy: jest.fn().mockResolvedValue([]),
      aggregate: jest.fn().mockResolvedValue({ _avg: { porcentajeAvance: 42.5 } }),
    },
    necesidad: { count: jest.fn().mockResolvedValue(3) },
    reporteCiudadano: { count: jest.fn().mockResolvedValue(10) },
    programa_groupBy: jest.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        DashboardService,
        ScopeService,
        {
          provide: PrismaService,
          useValue: {
            municipio: prisma.municipio,
            programa: { ...prisma.programa, groupBy: jest.fn().mockResolvedValue([]) },
            expediente: prisma.expediente,
            necesidad: prisma.necesidad,
            reporteCiudadano: prisma.reporteCiudadano,
            configuracionSistema: { findFirst: jest.fn().mockResolvedValue({ plazoAlertaEstancadoDias: 15, plazoAlertaCierreDias: 30 }) },
          },
        },
      ],
    }).compile();
    service = module.get(DashboardService);
  });

  it('resumen municipal filtra por rol', async () => {
    const user = { rol: Rol.MUNICIPAL, municipioId: 54n } as never;
    const result = await service.getResumen(user);
    expect(result.kpis.municipios).toBe(217);
    expect(result.rol).toBe(Rol.MUNICIPAL);
  });
});
