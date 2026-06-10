import { Injectable, NotFoundException } from '@nestjs/common';
import { IndicadorRiesgo, Rol, Usuario } from '@prisma/client';
import { ScopeService } from '../common/scope.service';
import { toDecimalNumber, toId } from '../common/serialize.util';
import { PrismaService } from '../prisma/prisma.service';
import { buildCorredores, CORREDORES_DEFINICION } from './corredores-prioritarios';

@Injectable()
export class MunicipiosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scope: ScopeService,
  ) {}

  async findAll(user: Usuario) {
    const rows = await this.prisma.municipio.findMany({
      where: { activo: true, ...this.scope.municipioWhere(user) },
      orderBy: { nombre: 'asc' },
      select: {
        id: true,
        claveInegi: true,
        nombre: true,
        region: true,
        nivelRezago: true,
        latitud: true,
        longitud: true,
      },
    });
    return rows.map((m) => ({
      id: toId(m.id),
      claveInegi: m.claveInegi,
      nombre: m.nombre,
      region: m.region,
      nivelRezago: m.nivelRezago,
      latitud: toDecimalNumber(m.latitud),
      longitud: toDecimalNumber(m.longitud),
    }));
  }

  async getMapa(user: Usuario) {
    const nombresCorredor = new Set(CORREDORES_DEFINICION.flatMap((c) => [...c.municipios]));
    const municipios = await this.prisma.municipio.findMany({
      where: { activo: true, ...this.scope.municipioWhere(user) },
      include: { expedientes: true },
    });

    const coordsByNombre = new Map<string, { lat: number; lng: number }>();
    for (const m of municipios) {
      if (m.latitud != null && m.longitud != null) {
        coordsByNombre.set(m.nombre, { lat: Number(m.latitud), lng: Number(m.longitud) });
      }
    }
    if (nombresCorredor.size > coordsByNombre.size) {
      const extra = await this.prisma.municipio.findMany({
        where: { activo: true, nombre: { in: [...nombresCorredor] } },
        select: { nombre: true, latitud: true, longitud: true },
      });
      for (const m of extra) {
        if (m.latitud != null && m.longitud != null && !coordsByNombre.has(m.nombre)) {
          coordsByNombre.set(m.nombre, { lat: Number(m.latitud), lng: Number(m.longitud) });
        }
      }
    }

    const filas = municipios.map((m) => {
      const exps = m.expedientes;
      const avance =
        exps.length > 0
          ? exps.reduce((s, e) => s + Number(e.porcentajeAvance), 0) / exps.length
          : 0;
      const riesgo =
        exps.some((e) => e.indicadorRiesgo === IndicadorRiesgo.ROJO)
          ? IndicadorRiesgo.ROJO
          : exps.some((e) => e.indicadorRiesgo === IndicadorRiesgo.AMBAR)
            ? IndicadorRiesgo.AMBAR
            : IndicadorRiesgo.VERDE;

      return {
        id: toId(m.id),
        nombre: m.nombre,
        latitud: m.latitud ? Number(m.latitud) : null,
        longitud: m.longitud ? Number(m.longitud) : null,
        nivelRezago: m.nivelRezago,
        numExpedientes: exps.length,
        porcentajeAvance: Math.round(avance * 100) / 100,
        indicadorRiesgo: riesgo,
      };
    });

    return {
      municipios: filas,
      corredores: buildCorredores(coordsByNombre),
    };
  }

  async getPopup(id: bigint, user: Usuario) {
    await this.scope.getMunicipioOrThrow(id, user);
    const municipio = await this.prisma.municipio.findUnique({
      where: { id },
      include: {
        expedientes: true,
        asignaciones: { where: { activo: true }, include: { asesor: true } },
      },
    });
    if (!municipio) throw new NotFoundException();

    const programasActivos = await this.prisma.programa.count({ where: { activo: true } });

    return {
      id: toId(municipio.id),
      nombre: municipio.nombre,
      poblacion: municipio.poblacion,
      nivelRezago: municipio.nivelRezago,
      programasActivos,
      numExpedientes: municipio.expedientes.length,
      asesor: municipio.asignaciones[0]?.asesor
        ? {
            id: toId(municipio.asignaciones[0].asesor.id),
            nombre: municipio.asignaciones[0].asesor.nombreCompleto,
          }
        : null,
      porcentajeAvancePromedio:
        municipio.expedientes.length > 0
          ? Math.round(
              (municipio.expedientes.reduce((s, e) => s + Number(e.porcentajeAvance), 0) /
                municipio.expedientes.length) *
                100,
            ) / 100
          : 0,
    };
  }
}
