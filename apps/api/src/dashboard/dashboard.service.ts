import { Injectable } from '@nestjs/common';
import { NivelRezago, NivelUrgencia, Rol, Usuario } from '@prisma/client';
import { toCsv } from '../common/csv.util';
import { toId } from '../common/serialize.util';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  private municipioFilter(user: Usuario) {
    return user.rol === Rol.MUNICIPAL && user.municipioId
      ? { municipioId: user.municipioId }
      : {};
  }

  async getResumen(user: Usuario) {
    const municipioFilter = this.municipioFilter(user);
    const periodoAnterior = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalMunicipios,
      totalProgramas,
      totalExpedientes,
      expedientesPorEstatus,
      totalNecesidades,
      totalReportes,
      expedientesAnterior,
      necesidadesAnterior,
      avanceAgg,
    ] = await Promise.all([
      this.prisma.municipio.count({ where: { activo: true } }),
      this.prisma.programa.count({ where: { activo: true } }),
      this.prisma.expediente.count({ where: municipioFilter }),
      this.prisma.expediente.groupBy({
        by: ['estatus'],
        where: municipioFilter,
        _count: { _all: true },
      }),
      this.prisma.necesidad.count({ where: municipioFilter }),
      this.prisma.reporteCiudadano.count({
        where: user.municipioId ? { municipioId: user.municipioId } : {},
      }),
      this.prisma.expediente.count({
        where: { ...municipioFilter, fechaApertura: { lt: periodoAnterior } },
      }),
      this.prisma.necesidad.count({
        where: { ...municipioFilter, fechaRegistro: { lt: periodoAnterior } },
      }),
      this.prisma.expediente.aggregate({
        where: municipioFilter,
        _avg: { porcentajeAvance: true },
      }),
    ]);

    const porcentajeAvancePromedio = Math.round(Number(avanceAgg._avg.porcentajeAvance ?? 0) * 100) / 100;

    const deltaExpedientes =
      expedientesAnterior > 0
        ? Math.round(((totalExpedientes - expedientesAnterior) / expedientesAnterior) * 100)
        : 0;
    const deltaNecesidades =
      necesidadesAnterior > 0
        ? Math.round(((totalNecesidades - necesidadesAnterior) / necesidadesAnterior) * 100)
        : 0;

    return {
      rol: user.rol,
      kpis: {
        municipios: totalMunicipios,
        programasActivos: totalProgramas,
        expedientes: totalExpedientes,
        necesidades: totalNecesidades,
        reportesCiudadanos: totalReportes,
        porcentajeAvancePromedio,
        tendencias: {
          expedientesDeltaPct: deltaExpedientes,
          necesidadesDeltaPct: deltaNecesidades,
        },
      },
      expedientesPorEstatus: expedientesPorEstatus.map((row) => ({
        estatus: row.estatus,
        total: row._count._all,
      })),
    };
  }

  async getGraficos(user: Usuario) {
    const municipioFilter = this.municipioFilter(user);
    const config = await this.prisma.configuracionSistema.findFirst();
    const plazoCierre = config?.plazoAlertaCierreDias ?? 30;
    const plazoEstancado = config?.plazoAlertaEstancadoDias ?? 15;
    const limiteCierre = new Date(Date.now() + plazoCierre * 24 * 60 * 60 * 1000);
    const limiteEstancado = new Date(Date.now() - plazoEstancado * 24 * 60 * 60 * 1000);

    const [porDependencia, porEstatus, programasUrgentes, expedientesEstancados] =
      await Promise.all([
        this.prisma.programa.groupBy({
          by: ['dependenciaId'],
          where: { activo: true },
          _count: { _all: true },
        }),
        this.prisma.expediente.groupBy({
          by: ['estatus'],
          where: municipioFilter,
          _count: { _all: true },
        }),
        this.prisma.programa.count({
          where: { activo: true, vigenciaFin: { lte: limiteCierre } },
        }),
        this.prisma.expediente.count({
          where: { ...municipioFilter, fechaUltimaActividad: { lt: limiteEstancado } },
        }),
      ]);

    const dependencias = await this.prisma.dependencia.findMany();
    const depMap = new Map(dependencias.map((d) => [d.id, d.siglas]));

    const urgencias = {
      critica: programasUrgentes,
      alta: expedientesEstancados,
      moderada: Math.max(0, programasUrgentes - expedientesEstancados),
    };

    return {
      programasPorDependencia: porDependencia.map((r) => ({
        dependencia: depMap.get(r.dependenciaId) ?? `DEP-${r.dependenciaId}`,
        total: r._count._all,
      })),
      expedientesPorEstatus: porEstatus.map((r) => ({
        estatus: r.estatus,
        total: r._count._all,
      })),
      urgencias: {
        [NivelUrgencia.CRITICA]: urgencias.critica,
        [NivelUrgencia.ALTA]: urgencias.alta,
        [NivelUrgencia.MODERADA]: urgencias.moderada,
      },
    };
  }

  async getMunicipiosPrioritarios(user: Usuario) {
    if (user.rol === Rol.MUNICIPAL) return [];
    const municipios = await this.prisma.municipio.findMany({
      where: { activo: true, nivelRezago: { in: [NivelRezago.ALTO, NivelRezago.MUY_ALTO] } },
      include: { expedientes: true },
      orderBy: { nombre: 'asc' },
      take: 20,
    });
    return municipios.map((m) => {
      const avance =
        m.expedientes.length > 0
          ? m.expedientes.reduce((s, e) => s + Number(e.porcentajeAvance), 0) / m.expedientes.length
          : 0;
      return {
        id: toId(m.id),
        nombre: m.nombre,
        nivelRezago: m.nivelRezago,
        numExpedientes: m.expedientes.length,
        porcentajeAvance: Math.round(avance * 100) / 100,
      };
    });
  }

  async exportarCsv(user: Usuario) {
    const resumen = await this.getResumen(user);
    const rows = [
      { indicador: 'Municipios', valor: resumen.kpis.municipios },
      { indicador: 'Programas activos', valor: resumen.kpis.programasActivos },
      { indicador: 'Expedientes', valor: resumen.kpis.expedientes },
      { indicador: 'Necesidades', valor: resumen.kpis.necesidades },
      { indicador: 'Reportes ciudadanos', valor: resumen.kpis.reportesCiudadanos },
    ];
    return toCsv(rows, [
      { key: 'indicador', header: 'Indicador' },
      { key: 'valor', header: 'Valor' },
    ]);
  }
}
