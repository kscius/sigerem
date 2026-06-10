import { Injectable } from '@nestjs/common';
import { Prisma, TipoEvento, Usuario } from '@prisma/client';
import { createHash } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditoriaParams {
  entidad: string;
  entidadId: bigint;
  tipoEvento: TipoEvento;
  descripcion: string;
  usuario?: Usuario | null;
  datosPrevios?: Prisma.InputJsonValue;
  datosNuevos?: Prisma.InputJsonValue;
  ip?: string | null;
}

@Injectable()
export class AuditoriaService {
  constructor(private readonly prisma: PrismaService) {}

  static extractIp(headers: Record<string, string | string[] | undefined>, fallback?: string): string | null {
    const forwarded = headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
      return forwarded.split(',')[0]?.trim() ?? null;
    }
    return fallback ?? null;
  }

  async registrar(params: AuditoriaParams) {
    const last = await this.prisma.historialAuditoria.findFirst({
      where: { entidad: params.entidad, entidadId: params.entidadId },
      orderBy: { fecha: 'desc' },
      select: { hashEvento: true },
    });

    const payload = JSON.stringify({
      entidad: params.entidad,
      entidadId: params.entidadId.toString(),
      tipoEvento: params.tipoEvento,
      descripcion: params.descripcion,
      datosPrevios: params.datosPrevios ?? null,
      datosNuevos: params.datosNuevos ?? null,
      usuarioId: params.usuario?.id?.toString() ?? null,
      fecha: new Date().toISOString(),
    });

    const hashEvento = createHash('sha256').update(payload).digest('hex');

    return this.prisma.historialAuditoria.create({
      data: {
        entidad: params.entidad,
        entidadId: params.entidadId,
        tipoEvento: params.tipoEvento,
        descripcion: params.descripcion,
        usuarioId: params.usuario?.id ?? null,
        datosPrevios: params.datosPrevios,
        datosNuevos: params.datosNuevos,
        ipOrigen: params.ip ?? null,
        hashPrevio: last?.hashEvento ?? null,
        hashEvento,
      },
    });
  }
}
