import { BadRequestException, Injectable } from '@nestjs/common';
import { EstatusReporte, Prisma, Rol, Usuario } from '@prisma/client';
import { ScopeService } from '../common/scope.service';
import { parseBigInt, toDecimalNumber, toId } from '../common/serialize.util';
import { ClasificadorReportesService } from '../ia/clasificador-reportes.service';
import { DetectorPatronesService } from '../ia/detector-patrones.service';
import { PrismaService } from '../prisma/prisma.service';
import { AtenderReporteDto, CreateReporteDto, QueryReporteDto } from './dto/reporte.dto';

@Injectable()
export class ReportesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scope: ScopeService,
    private readonly clasificador: ClasificadorReportesService,
    private readonly detector: DetectorPatronesService,
  ) {}

  private map(r: {
    id: bigint;
    descripcion: string;
    categoriaId: number | null;
    prioridad: number | null;
    municipioId: bigint | null;
    estatus: EstatusReporte;
    clasificadoPorIa: boolean;
    confianzaIa: Prisma.Decimal | null;
    fechaReporte: Date;
    fechaAtencion: Date | null;
    categoria?: { id: number; nombre: string } | null;
    municipio?: { id: bigint; nombre: string } | null;
  }) {
    return {
      id: toId(r.id),
      descripcion: r.descripcion,
      categoriaId: r.categoriaId,
      prioridad: r.prioridad,
      municipioId: toId(r.municipioId),
      estatus: r.estatus,
      clasificadoPorIa: r.clasificadoPorIa,
      confianzaIa: toDecimalNumber(r.confianzaIa),
      fechaReporte: r.fechaReporte,
      fechaAtencion: r.fechaAtencion,
      categoria: r.categoria,
      municipio: r.municipio ? { id: toId(r.municipio.id), nombre: r.municipio.nombre } : null,
    };
  }

  async create(dto: CreateReporteDto, user: Usuario) {
    const municipioId =
      user.rol === Rol.MUNICIPAL
        ? user.municipioId
        : dto.municipioId
          ? parseBigInt(dto.municipioId)
          : null;
    if (!municipioId) throw new BadRequestException('municipioId es requerido');

    const clasificacion = await this.clasificador.clasificar(dto.descripcion);
    const row = await this.prisma.reporteCiudadano.create({
      data: {
        descripcion: dto.descripcion,
        municipioId,
        categoriaId: clasificacion.categoriaId,
        prioridad: clasificacion.prioridad,
        clasificadoPorIa: true,
        confianzaIa: clasificacion.confianza,
        latitud: dto.latitud,
        longitud: dto.longitud,
        clusterRecurrencia: clasificacion.categoriaId
          ? `cat-${clasificacion.categoriaId}`
          : 'general',
        estatus: EstatusReporte.CLASIFICADO,
      },
      include: { categoria: true, municipio: true },
    });
    return { ...this.map(row), clasificacion };
  }

  async findAll(user: Usuario, query: QueryReporteDto) {
    const where: Prisma.ReporteCiudadanoWhereInput = { ...this.scope.reporteWhere(user) };
    if (query.municipioId) where.municipioId = parseBigInt(query.municipioId);
    if (query.categoriaId) where.categoriaId = query.categoriaId;
    if (query.estatus) where.estatus = query.estatus;
    if (query.prioridad) where.prioridad = query.prioridad;
    if (query.desde || query.hasta) {
      where.fechaReporte = {};
      if (query.desde) where.fechaReporte.gte = new Date(query.desde);
      if (query.hasta) where.fechaReporte.lte = new Date(query.hasta);
    }

    const rows = await this.prisma.reporteCiudadano.findMany({
      where,
      orderBy: { fechaReporte: 'desc' },
      include: { categoria: true, municipio: true },
    });
    return rows.map((r) => this.map(r));
  }

  async findOne(id: bigint, user: Usuario) {
    const row = await this.prisma.reporteCiudadano.findUnique({
      where: { id },
      include: { categoria: true, municipio: true },
    });
    if (!row) throw new BadRequestException('Reporte no encontrado');
    this.scope.assertReporteAccess(row, user);
    return this.map(row);
  }

  async atender(id: bigint, dto: AtenderReporteDto, user: Usuario) {
    const existing = await this.findOne(id, user);
    const row = await this.prisma.reporteCiudadano.update({
      where: { id },
      data: {
        estatus: dto.estatus,
        atendidoPorId: user.id,
        fechaAtencion: dto.estatus === EstatusReporte.ATENDIDO ? new Date() : existing.fechaAtencion,
      },
      include: { categoria: true, municipio: true },
    });
    return this.map(row);
  }

  async graficos(user: Usuario) {
    const where = this.scope.reporteWhere(user);
    const [porCategoriaRaw, porMunicipioRaw, promedio] = await Promise.all([
      this.prisma.reporteCiudadano.groupBy({
        by: ['categoriaId'],
        where,
        _count: { _all: true },
      }),
      user.rol !== Rol.MUNICIPAL
        ? this.prisma.reporteCiudadano.groupBy({
            by: ['municipioId'],
            where,
            _count: { _all: true },
          })
        : Promise.resolve([]),
      this.prisma.reporteCiudadano.findMany({
        where: { ...where, fechaAtencion: { not: null } },
        select: { fechaReporte: true, fechaAtencion: true },
      }),
    ]);

    const categoriaIds = porCategoriaRaw
      .map((r) => r.categoriaId)
      .filter((id): id is number => id != null);
    const municipioIds = porMunicipioRaw
      .map((r) => r.municipioId)
      .filter((id): id is bigint => id != null);

    const [categorias, municipios] = await Promise.all([
      categoriaIds.length > 0
        ? this.prisma.categoria.findMany({
            where: { id: { in: categoriaIds } },
            select: { id: true, nombre: true },
          })
        : Promise.resolve([]),
      municipioIds.length > 0
        ? this.prisma.municipio.findMany({
            where: { id: { in: municipioIds } },
            select: { id: true, nombre: true },
          })
        : Promise.resolve([]),
    ]);

    const categoriaNombre = new Map(categorias.map((c) => [c.id, c.nombre]));
    const municipioNombre = new Map(municipios.map((m) => [toId(m.id), m.nombre]));

    const porCategoria = porCategoriaRaw.map((r) => ({
      nombre: r.categoriaId != null ? (categoriaNombre.get(r.categoriaId) ?? 'Sin categoria') : 'Sin categoria',
      total: r._count._all,
    }));

    const porMunicipio = porMunicipioRaw.map((r) => ({
      nombre: r.municipioId != null ? (municipioNombre.get(toId(r.municipioId)) ?? 'Sin municipio') : 'Sin municipio',
      total: r._count._all,
    }));

    const tiempos = promedio
      .filter((r) => r.fechaAtencion)
      .map((r) => (r.fechaAtencion!.getTime() - r.fechaReporte.getTime()) / (1000 * 60 * 60 * 24));
    const tiempoPromedioAtencionDias =
      tiempos.length > 0 ? Math.round((tiempos.reduce((a, b) => a + b, 0) / tiempos.length) * 10) / 10 : 0;

    return { porCategoria, porMunicipio, tiempoPromedioAtencionDias };
  }

  recurrentes() {
    return this.detector.detectarRecurrentes();
  }
}
