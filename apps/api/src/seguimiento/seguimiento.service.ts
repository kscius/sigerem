import { Injectable } from '@nestjs/common';
import { IndicadorRiesgo, NivelRezago, Rol, Usuario } from '@prisma/client';
import { parseBigInt, toDecimalNumber, toId } from '../common/serialize.util';
import { PrismaService } from '../prisma/prisma.service';

const TIPO_ALERTA_MAP: Record<number, string> = {
  1: 'ESTANCADO',
  2: 'MULTIPLES_OBSERVACIONES',
  3: 'CIERRE_PROXIMO',
  4: 'SIN_EXPEDIENTE',
};

@Injectable()
export class SeguimientoService {
  constructor(private readonly prisma: PrismaService) {}

  async getPanel() {
    const municipios = await this.prisma.municipio.findMany({
      where: { activo: true },
      include: {
        expedientes: true,
        asignaciones: { where: { activo: true }, include: { asesor: true } },
      },
      orderBy: { nombre: 'asc' },
    });

    return municipios.map((m) => {
      const exps = m.expedientes;
      const avancePromedio =
        exps.length > 0
          ? exps.reduce((s, e) => s + Number(e.porcentajeAvance), 0) / exps.length
          : 0;
      const alertas = exps.filter((e) => e.indicadorRiesgo === IndicadorRiesgo.ROJO).length;
      const riesgo =
        alertas > 0
          ? IndicadorRiesgo.ROJO
          : exps.some((e) => e.indicadorRiesgo === IndicadorRiesgo.AMBAR)
            ? IndicadorRiesgo.AMBAR
            : IndicadorRiesgo.VERDE;

      return {
        municipioId: toId(m.id),
        nombre: m.nombre,
        nivelRezago: m.nivelRezago,
        numExpedientes: exps.length,
        porcentajeAvancePromedio: Math.round(avancePromedio * 100) / 100,
        alertasActivas: alertas,
        asesor: m.asignaciones[0]?.asesor
          ? { id: toId(m.asignaciones[0].asesor.id), nombre: m.asignaciones[0].asesor.nombreCompleto }
          : null,
        indicadorRiesgo: riesgo,
      };
    });
  }

  async getAlertas() {
    const config = await this.prisma.configuracionSistema.findFirst();
    const plazoEstancado = config?.plazoAlertaEstancadoDias ?? 15;
    const plazoCierre = config?.plazoAlertaCierreDias ?? 30;
    const limiteEstancado = new Date(Date.now() - plazoEstancado * 24 * 60 * 60 * 1000);
    const limiteCierre = new Date(Date.now() + plazoCierre * 24 * 60 * 60 * 1000);

    const docsObservadosRaw = await this.prisma.documento.findMany({
      where: { estado: 'OBSERVADO' },
      select: { expedienteId: true },
    });
    const obsCounts = new Map<bigint, number>();
    for (const d of docsObservadosRaw) {
      obsCounts.set(d.expedienteId, (obsCounts.get(d.expedienteId) ?? 0) + 1);
    }
    const docsObservados = [...obsCounts.entries()]
      .filter(([, count]) => count >= 3)
      .map(([expedienteId, count]) => ({ expedienteId, count }));

    const [estancados, cierreProximo, sinExpediente] = await Promise.all([
      this.prisma.expediente.findMany({
        where: { fechaUltimaActividad: { lt: limiteEstancado } },
        include: { municipio: true, programa: true },
      }),
      this.prisma.expediente.findMany({
        where: {
          programa: { vigenciaFin: { lte: limiteCierre } },
          porcentajeAvance: { lt: 50 },
        },
        include: { municipio: true, programa: true },
      }),
      this.prisma.municipio.findMany({
        where: {
          nivelRezago: { in: [NivelRezago.ALTO, NivelRezago.MUY_ALTO] },
          expedientes: { none: { estatus: { not: 'APROBADO' } } },
        },
      }),
    ]);

    type AlertaRow = {
      tipoNum: number;
      municipioId: bigint;
      municipioNombre: string;
      descripcion: string;
      fecha: Date;
      expedienteId: string | null;
      folio: string | null;
    };

    const alertas: AlertaRow[] = [
      ...estancados.map((e) => ({
        tipoNum: 1,
        municipioId: e.municipioId,
        municipioNombre: e.municipio.nombre,
        descripcion: `Expediente ${e.folio} sin actividad > ${plazoEstancado} dias`,
        fecha: e.fechaUltimaActividad,
        expedienteId: toId(e.id),
        folio: e.folio,
      })),
      ...cierreProximo.map((e) => ({
        tipoNum: 3,
        municipioId: e.municipioId,
        municipioNombre: e.municipio.nombre,
        descripcion: `Programa ${e.programa.nombre} cierra pronto con avance ${toDecimalNumber(e.porcentajeAvance)}%`,
        fecha: e.fechaUltimaActividad,
        expedienteId: toId(e.id),
        folio: e.folio,
      })),
      ...sinExpediente.map((m) => ({
        tipoNum: 4,
        municipioId: m.id,
        municipioNombre: m.nombre,
        descripcion: 'Municipio prioritario sin expediente activo',
        fecha: new Date(),
        expedienteId: null,
        folio: null,
      })),
    ];

    for (const g of docsObservados) {
      const exp = await this.prisma.expediente.findUnique({
        where: { id: g.expedienteId },
        include: { municipio: true },
      });
      if (exp) {
        alertas.push({
          tipoNum: 2,
          municipioId: exp.municipioId,
          municipioNombre: exp.municipio.nombre,
          descripcion: `Expediente ${exp.folio} con ${g.count} documentos observados`,
          fecha: exp.fechaUltimaActividad,
          expedienteId: toId(exp.id),
          folio: exp.folio,
        });
      }
    }

    return alertas.map((a, index) => ({
      id: `${TIPO_ALERTA_MAP[a.tipoNum] ?? 'ALERTA'}-${a.expedienteId ?? toId(a.municipioId)}-${index}`,
      tipo: TIPO_ALERTA_MAP[a.tipoNum] ?? String(a.tipoNum),
      municipioId: toId(a.municipioId),
      municipioNombre: a.municipioNombre,
      descripcion: a.descripcion,
      fecha: a.fecha,
      expedienteId: a.expedienteId,
      folio: a.folio,
    }));
  }

  async getMunicipioDetalle(municipioId: bigint) {
    const municipio = await this.prisma.municipio.findUnique({
      where: { id: municipioId },
      include: {
        expedientes: { include: { programa: true, documentos: true } },
        asignaciones: { where: { activo: true }, include: { asesor: true } },
      },
    });
    if (!municipio) return null;
    const historial = await this.prisma.historialAuditoria.findMany({
      where: {
        entidad: 'expediente',
        entidadId: { in: municipio.expedientes.map((e) => e.id) },
      },
      orderBy: { fecha: 'desc' },
      take: 30,
    });
    return {
      municipio: { id: toId(municipio.id), nombre: municipio.nombre, nivelRezago: municipio.nivelRezago },
      expedientes: municipio.expedientes.map((e) => ({
        id: toId(e.id),
        folio: e.folio,
        estatus: e.estatus,
        porcentajeAvance: toDecimalNumber(e.porcentajeAvance),
        programa: e.programa.nombre,
        documentosPendientes: e.documentos.filter((d) => d.estado !== 'VALIDADO').length,
      })),
      historial,
      asesor: municipio.asignaciones[0]?.asesor ?? null,
    };
  }

  async getAsesoresCandidatos() {
    const rows = await this.prisma.usuario.findMany({
      where: { rol: Rol.ESTATAL, isActive: true },
      orderBy: { nombreCompleto: 'asc' },
      select: { id: true, nombreCompleto: true, email: true },
    });
    return rows.map((r) => ({
      id: toId(r.id),
      nombre: r.nombreCompleto ?? r.email,
    }));
  }

  async getAsesores() {
    const rows = await this.prisma.asignacionAsesor.findMany({
      where: { activo: true },
      include: { asesor: true, municipio: true },
      orderBy: { fechaAsignacion: 'desc' },
    });
    return rows.map((r) => ({
      id: toId(r.id),
      asesorId: toId(r.asesorId),
      municipioId: toId(r.municipioId),
      asesorNombre: r.asesor?.nombreCompleto ?? r.asesor?.email ?? '',
      municipioNombre: r.municipio?.nombre ?? '',
      fechaAsignacion: r.fechaAsignacion,
      activo: r.activo,
      evaluacionDesempeno: r.evaluacionDesempeno != null ? Number(r.evaluacionDesempeno) : null,
    }));
  }

  async asignarAsesor(data: { asesorId: string; municipioId: string }, user: Usuario) {
    await this.prisma.asignacionAsesor.updateMany({
      where: { municipioId: parseBigInt(data.municipioId), activo: true },
      data: { activo: false, fechaBaja: new Date() },
    });
    return this.prisma.asignacionAsesor.create({
      data: {
        asesorId: parseBigInt(data.asesorId),
        municipioId: parseBigInt(data.municipioId),
        asignadoPorId: user.id,
      },
      include: { asesor: true, municipio: true },
    });
  }

  async actualizarAsesor(
    id: bigint,
    data: { activo?: boolean; evaluacionDesempeno?: number; notasEvaluacion?: string },
  ) {
    return this.prisma.asignacionAsesor.update({
      where: { id },
      data: {
        activo: data.activo,
        evaluacionDesempeno: data.evaluacionDesempeno,
        notasEvaluacion: data.notasEvaluacion,
        fechaBaja: data.activo === false ? new Date() : undefined,
      },
      include: { asesor: true, municipio: true },
    });
  }

  async getCarteraAsesor(asesorId: bigint) {
    return this.prisma.asignacionAsesor.findMany({
      where: { asesorId, activo: true },
      include: { municipio: true },
    });
  }
}
