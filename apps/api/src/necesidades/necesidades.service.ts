import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { EstatusNecesidad, Prisma, Rol, TipoEvento, Usuario } from '@prisma/client';
import { AuditoriaService } from '../common/auditoria.service';
import { ScopeService } from '../common/scope.service';
import { parseBigInt, toId } from '../common/serialize.util';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateNecesidadDto,
  QueryNecesidadDto,
  TransicionNecesidadDto,
  UpdateNecesidadDto,
} from './dto/necesidad.dto';

const TRANSICIONES: Record<EstatusNecesidad, EstatusNecesidad[]> = {
  IDENTIFICADA: [EstatusNecesidad.EN_ANALISIS],
  EN_ANALISIS: [EstatusNecesidad.PROGRAMA_SUGERIDO, EstatusNecesidad.IDENTIFICADA],
  PROGRAMA_SUGERIDO: [EstatusNecesidad.EN_GESTION, EstatusNecesidad.EN_ANALISIS],
  EN_GESTION: [EstatusNecesidad.ATENDIDA, EstatusNecesidad.PROGRAMA_SUGERIDO],
  ATENDIDA: [],
};

@Injectable()
export class NecesidadesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scope: ScopeService,
    private readonly auditoria: AuditoriaService,
  ) {}

  private map(n: {
    id: bigint;
    titulo: string;
    descripcion: string;
    categoriaId: number;
    municipioId: bigint;
    ubicacionDetalle: string | null;
    prioridad: string;
    estatus: EstatusNecesidad;
    programaSugeridoId: bigint | null;
    notas: string | null;
    fechaRegistro: Date;
    categoria?: { id: number; nombre: string; slug: string };
    municipio?: { id: bigint; nombre: string };
    programaSugerido?: { id: bigint; nombre: string } | null;
  }) {
    return {
      id: toId(n.id),
      titulo: n.titulo,
      descripcion: n.descripcion,
      categoriaId: n.categoriaId,
      municipioId: toId(n.municipioId),
      ubicacionDetalle: n.ubicacionDetalle,
      prioridad: n.prioridad,
      estatus: n.estatus,
      programaSugeridoId: toId(n.programaSugeridoId),
      notas: n.notas,
      fechaRegistro: n.fechaRegistro,
      categoria: n.categoria,
      municipio: n.municipio ? { id: toId(n.municipio.id), nombre: n.municipio.nombre } : undefined,
      programaSugerido: n.programaSugerido
        ? { id: toId(n.programaSugerido.id), nombre: n.programaSugerido.nombre }
        : null,
    };
  }

  async findAll(user: Usuario, query: QueryNecesidadDto) {
    const where: Prisma.NecesidadWhereInput = { ...this.scope.necesidadWhere(user) };
    if (query.municipioId) where.municipioId = parseBigInt(query.municipioId);
    if (query.estatus) where.estatus = query.estatus;
    if (query.categoriaId) where.categoriaId = query.categoriaId;
    if (query.prioridad) where.prioridad = query.prioridad;

    const rows = await this.prisma.necesidad.findMany({
      where,
      orderBy: { fechaRegistro: 'desc' },
      include: {
        categoria: true,
        municipio: { select: { id: true, nombre: true } },
        programaSugerido: { select: { id: true, nombre: true } },
      },
    });
    return rows.map((r) => this.map(r));
  }

  async findOne(id: bigint, user: Usuario) {
    const row = await this.scope.getNecesidadOrThrow(id, user);
    return this.map(row);
  }

  async create(dto: CreateNecesidadDto, user: Usuario, ip?: string | null) {
    const municipioId =
      user.rol === Rol.MUNICIPAL
        ? user.municipioId
        : dto.municipioId
          ? parseBigInt(dto.municipioId)
          : null;
    if (!municipioId) {
      throw new BadRequestException('municipioId es requerido');
    }
    this.scope.assertMunicipioAccess(user, municipioId);

    const row = await this.prisma.necesidad.create({
      data: {
        titulo: dto.titulo,
        descripcion: dto.descripcion,
        categoriaId: dto.categoriaId,
        municipioId,
        ubicacionDetalle: dto.ubicacionDetalle,
        prioridad: dto.prioridad,
        programaSugeridoId: dto.programaSugeridoId ? parseBigInt(dto.programaSugeridoId) : undefined,
        notas: dto.notas,
        creadoPorId: user.id,
      },
      include: {
        categoria: true,
        municipio: { select: { id: true, nombre: true } },
        programaSugerido: { select: { id: true, nombre: true } },
      },
    });

    await this.auditoria.registrar({
      entidad: 'necesidad',
      entidadId: row.id,
      tipoEvento: TipoEvento.CAMBIO_ESTATUS,
      descripcion: `Necesidad creada: ${row.titulo}`,
      usuario: user,
      ip,
      datosNuevos: { estatus: row.estatus },
    });

    return this.map(row);
  }

  async update(id: bigint, dto: UpdateNecesidadDto, user: Usuario) {
    if (user.rol === Rol.ESTATAL) {
      throw new ForbiddenException('El rol estatal solo puede consultar necesidades');
    }
    const existing = await this.scope.getNecesidadOrThrow(id, user);
    const row = await this.prisma.necesidad.update({
      where: { id },
      data: {
        titulo: dto.titulo,
        descripcion: dto.descripcion,
        categoriaId: dto.categoriaId,
        ubicacionDetalle: dto.ubicacionDetalle,
        prioridad: dto.prioridad,
        programaSugeridoId: dto.programaSugeridoId ? parseBigInt(dto.programaSugeridoId) : undefined,
        notas: dto.notas,
      },
      include: {
        categoria: true,
        municipio: { select: { id: true, nombre: true } },
        programaSugerido: { select: { id: true, nombre: true } },
      },
    });
    return this.map({ ...row, estatus: existing.estatus });
  }

  async transicion(id: bigint, dto: TransicionNecesidadDto, user: Usuario, ip?: string | null) {
    if (user.rol === Rol.ESTATAL) {
      throw new ForbiddenException('El rol estatal no puede cambiar estatus de necesidades');
    }
    const existing = await this.scope.getNecesidadOrThrow(id, user);
    const allowed = TRANSICIONES[existing.estatus];
    if (!allowed.includes(dto.estatus)) {
      throw new BadRequestException(
        `Transicion no permitida de ${existing.estatus} a ${dto.estatus}`,
      );
    }
    const row = await this.prisma.necesidad.update({
      where: { id },
      data: {
        estatus: dto.estatus,
        notas: dto.notas ?? existing.notas,
      },
      include: {
        categoria: true,
        municipio: { select: { id: true, nombre: true } },
        programaSugerido: { select: { id: true, nombre: true } },
      },
    });

    await this.auditoria.registrar({
      entidad: 'necesidad',
      entidadId: id,
      tipoEvento: TipoEvento.CAMBIO_ESTATUS,
      descripcion: `Transicion ${existing.estatus} -> ${dto.estatus}`,
      usuario: user,
      ip,
      datosPrevios: { estatus: existing.estatus },
      datosNuevos: { estatus: dto.estatus },
    });

    return this.map(row);
  }

  async softDelete(id: bigint, user: Usuario) {
    if (user.rol !== Rol.ADMIN) {
      throw new ForbiddenException('Solo administradores pueden eliminar necesidades');
    }
    await this.scope.getNecesidadOrThrow(id, user);
    await this.prisma.necesidad.delete({ where: { id } });
    return { ok: true };
  }
}
