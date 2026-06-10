import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Expediente, Municipio, Necesidad, Prisma, ReporteCiudadano, Rol, Usuario } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScopeService {
  constructor(private readonly prisma: PrismaService) {}

  municipioWhere(user: Usuario): Prisma.MunicipioWhereInput {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return {};
    if (user.rol === Rol.MUNICIPAL && user.municipioId) {
      return { id: user.municipioId };
    }
    return { id: -1n };
  }

  expedienteWhere(user: Usuario): Prisma.ExpedienteWhereInput {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return {};
    if (user.rol === Rol.MUNICIPAL && user.municipioId) {
      return { municipioId: user.municipioId };
    }
    return { id: -1n };
  }

  necesidadWhere(user: Usuario): Prisma.NecesidadWhereInput {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return {};
    if (user.rol === Rol.MUNICIPAL && user.municipioId) {
      return { municipioId: user.municipioId };
    }
    return { id: -1n };
  }

  reporteWhere(user: Usuario): Prisma.ReporteCiudadanoWhereInput {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return {};
    if (user.rol === Rol.MUNICIPAL && user.municipioId) {
      return { municipioId: user.municipioId };
    }
    return { id: -1n };
  }

  assertMunicipioAccess(user: Usuario, municipioId: bigint): void {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return;
    if (user.rol === Rol.MUNICIPAL && user.municipioId === municipioId) return;
    throw new ForbiddenException('No tiene permiso para acceder a este municipio');
  }

  assertExpedienteAccess(expediente: Expediente, user: Usuario): void {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return;
    if (user.rol === Rol.MUNICIPAL && expediente.municipioId === user.municipioId) return;
    throw new ForbiddenException('No tiene permiso para acceder a este expediente');
  }

  assertNecesidadAccess(necesidad: Necesidad, user: Usuario): void {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return;
    if (user.rol === Rol.MUNICIPAL && necesidad.municipioId === user.municipioId) return;
    throw new ForbiddenException('No tiene permiso para acceder a esta necesidad');
  }

  assertReporteAccess(reporte: ReporteCiudadano, user: Usuario): void {
    if (user.rol === Rol.ADMIN || user.rol === Rol.ESTATAL) return;
    if (user.rol === Rol.MUNICIPAL && reporte.municipioId === user.municipioId) return;
    throw new ForbiddenException('No tiene permiso para acceder a este reporte');
  }

  async getExpedienteOrThrow(id: bigint, user: Usuario) {
    const expediente = await this.prisma.expediente.findUnique({
      where: { id },
      include: {
        municipio: true,
        programa: { include: { documentosRequeridos: true } },
        documentos: true,
      },
    });
    if (!expediente) throw new NotFoundException('Expediente no encontrado');
    this.assertExpedienteAccess(expediente, user);
    return expediente;
  }

  async getNecesidadOrThrow(id: bigint, user: Usuario) {
    const necesidad = await this.prisma.necesidad.findUnique({
      where: { id },
      include: { categoria: true, municipio: true, programaSugerido: true },
    });
    if (!necesidad) throw new NotFoundException('Necesidad no encontrada');
    this.assertNecesidadAccess(necesidad, user);
    return necesidad;
  }

  async getMunicipioOrThrow(id: bigint, user: Usuario): Promise<Municipio> {
    const municipio = await this.prisma.municipio.findUnique({ where: { id } });
    if (!municipio) throw new NotFoundException('Municipio no encontrado');
    this.assertMunicipioAccess(user, municipio.id);
    return municipio;
  }
}
