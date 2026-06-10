import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import {
  EstatusExpediente,
  Prisma,
  Rol,
  TipoEvento,
  Usuario,
} from '@prisma/client';
import { AuditoriaService } from '../common/auditoria.service';
import { generarFolioExpediente } from '../common/folio.util';
import { ScopeService } from '../common/scope.service';
import { parseBigInt, toDecimalNumber, toId } from '../common/serialize.util';
import { PrismaService } from '../prisma/prisma.service';
import {
  calcularIndicadorRiesgo,
  calcularPorcentajeAvance,
  toDecimalAvance,
} from './expediente-calculo.util';
import {
  CambioEstatusExpedienteDto,
  CreateExpedienteDto,
  QueryExpedienteDto,
} from './dto/expediente.dto';

const TRANSICIONES_EXP: Record<EstatusExpediente, EstatusExpediente[]> = {
  EN_INTEGRACION: [EstatusExpediente.LISTO_PARA_ENVIO],
  LISTO_PARA_ENVIO: [EstatusExpediente.EN_REVISION_ESTATAL, EstatusExpediente.EN_INTEGRACION],
  EN_REVISION_ESTATAL: [EstatusExpediente.APROBADO, EstatusExpediente.OBSERVADO],
  APROBADO: [],
  OBSERVADO: [EstatusExpediente.EN_INTEGRACION],
};

@Injectable()
export class ExpedientesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scope: ScopeService,
    private readonly auditoria: AuditoriaService,
  ) {}

  private map(e: {
    id: bigint;
    folio: string;
    municipioId: bigint;
    programaId: bigint;
    necesidadId: bigint | null;
    estatus: EstatusExpediente;
    porcentajeAvance: Prisma.Decimal;
    indicadorRiesgo: string | null;
    fechaApertura: Date;
    fechaUltimaActividad: Date;
    fechaEnvio: Date | null;
    municipio?: { id: bigint; nombre: string };
    programa?: { id: bigint; nombre: string };
    documentos?: unknown[];
  }) {
    return {
      id: toId(e.id),
      folio: e.folio,
      municipioId: toId(e.municipioId),
      programaId: toId(e.programaId),
      necesidadId: toId(e.necesidadId),
      estatus: e.estatus,
      porcentajeAvance: toDecimalNumber(e.porcentajeAvance),
      indicadorRiesgo: e.indicadorRiesgo,
      fechaApertura: e.fechaApertura,
      fechaUltimaActividad: e.fechaUltimaActividad,
      fechaEnvio: e.fechaEnvio,
      municipio: e.municipio ? { id: toId(e.municipio.id), nombre: e.municipio.nombre } : undefined,
      programa: e.programa ? { id: toId(e.programa.id), nombre: e.programa.nombre } : undefined,
      documentos: e.documentos,
    };
  }

  async recalcularAvance(expedienteId: bigint, plazoEstancadoDias = 15) {
    const expediente = await this.prisma.expediente.findUnique({
      where: { id: expedienteId },
      include: {
        programa: { include: { documentosRequeridos: true } },
        documentos: true,
      },
    });
    if (!expediente) return;

    const porcentaje = calcularPorcentajeAvance(
      expediente.programa.documentosRequeridos,
      expediente.documentos,
    );
    const indicador = calcularIndicadorRiesgo(
      porcentaje,
      expediente.fechaUltimaActividad,
      plazoEstancadoDias,
    );

    await this.prisma.expediente.update({
      where: { id: expedienteId },
      data: {
        porcentajeAvance: toDecimalAvance(porcentaje),
        indicadorRiesgo: indicador,
        fechaUltimaActividad: new Date(),
      },
    });
  }

  async findAll(user: Usuario, query: QueryExpedienteDto) {
    const where: Prisma.ExpedienteWhereInput = { ...this.scope.expedienteWhere(user) };
    if (query.municipioId) where.municipioId = parseBigInt(query.municipioId);
    if (query.estatus) where.estatus = query.estatus;
    if (query.programaId) where.programaId = parseBigInt(query.programaId);

    const rows = await this.prisma.expediente.findMany({
      where,
      orderBy: { fechaUltimaActividad: 'desc' },
      include: {
        municipio: { select: { id: true, nombre: true } },
        programa: { select: { id: true, nombre: true } },
      },
    });
    return rows.map((r) => this.map(r));
  }

  async findOne(id: bigint, user: Usuario) {
    const row = await this.scope.getExpedienteOrThrow(id, user);
    const historial = await this.prisma.historialAuditoria.findMany({
      where: { entidad: 'expediente', entidadId: id },
      orderBy: { fecha: 'desc' },
      take: 50,
      include: { usuario: { select: { id: true, nombreCompleto: true, email: true } } },
    });
    return {
      ...this.map({
        ...row,
        documentos: row.documentos.map((d) => ({
          id: toId(d.id),
          nombre: d.nombre,
          estado: d.estado,
          observacion: d.observacion,
          fechaCarga: d.fechaCarga,
          documentoRequeridoId: toId(d.documentoRequeridoId),
        })),
      }),
      historial: historial.map((h) => ({
        id: toId(h.id),
        tipoEvento: h.tipoEvento,
        descripcion: h.descripcion,
        fecha: h.fecha,
        usuario: h.usuario
          ? { id: toId(h.usuario.id), nombre: h.usuario.nombreCompleto, email: h.usuario.email }
          : null,
      })),
    };
  }

  async create(dto: CreateExpedienteDto, user: Usuario, ip?: string | null) {
    if (user.rol === Rol.ESTATAL) {
      throw new ForbiddenException('El rol estatal no puede crear expedientes');
    }
    const municipioId =
      user.rol === Rol.MUNICIPAL ? user.municipioId : dto.municipioId ? parseBigInt(dto.municipioId) : null;
    if (!municipioId) throw new BadRequestException('municipioId es requerido');

    const programaId = parseBigInt(dto.programaId);
    const existing = await this.prisma.expediente.findUnique({
      where: { municipioId_programaId: { municipioId, programaId } },
    });
    if (existing) {
      throw new BadRequestException('Ya existe un expediente para este municipio y programa');
    }

    const folio = await generarFolioExpediente(async (prefix) => {
      const last = await this.prisma.expediente.findFirst({
        where: { folio: { startsWith: prefix } },
        orderBy: { folio: 'desc' },
        select: { folio: true },
      });
      return last?.folio ?? null;
    });

    const row = await this.prisma.expediente.create({
      data: {
        folio,
        municipioId,
        programaId,
        necesidadId: dto.necesidadId ? parseBigInt(dto.necesidadId) : undefined,
      },
      include: {
        municipio: { select: { id: true, nombre: true } },
        programa: { select: { id: true, nombre: true } },
      },
    });

    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: row.id,
      tipoEvento: TipoEvento.CAMBIO_ESTATUS,
      descripcion: `Expediente creado: ${folio}`,
      usuario: user,
      ip,
      datosNuevos: { estatus: row.estatus, folio },
    });

    return this.map(row);
  }

  async cambiarEstatus(
    id: bigint,
    dto: CambioEstatusExpedienteDto,
    user: Usuario,
    ip?: string | null,
  ) {
    const existing = await this.scope.getExpedienteOrThrow(id, user);
    const allowed = TRANSICIONES_EXP[existing.estatus];
    if (!allowed.includes(dto.estatus)) {
      throw new BadRequestException(
        `Transicion no permitida de ${existing.estatus} a ${dto.estatus}`,
      );
    }
    if (user.rol === Rol.MUNICIPAL && dto.estatus !== EstatusExpediente.LISTO_PARA_ENVIO) {
      throw new ForbiddenException('El municipio solo puede marcar listo para envio');
    }

    const row = await this.prisma.expediente.update({
      where: { id },
      data: {
        estatus: dto.estatus,
        fechaUltimaActividad: new Date(),
        fechaEnvio:
          dto.estatus === EstatusExpediente.EN_REVISION_ESTATAL ? new Date() : existing.fechaEnvio,
      },
      include: {
        municipio: { select: { id: true, nombre: true } },
        programa: { select: { id: true, nombre: true } },
      },
    });

    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: id,
      tipoEvento: TipoEvento.CAMBIO_ESTATUS,
      descripcion: `Estatus ${existing.estatus} -> ${dto.estatus}`,
      usuario: user,
      ip,
      datosPrevios: { estatus: existing.estatus },
      datosNuevos: { estatus: dto.estatus },
    });

    return this.map(row);
  }
}
