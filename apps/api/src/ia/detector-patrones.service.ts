import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { toId } from '../common/serialize.util';

@Injectable()
export class DetectorPatronesService {
  constructor(private readonly prisma: PrismaService) {}

  async detectarRecurrentes(desde?: Date, hasta?: Date, umbral = 3) {
    const fechaDesde = desde ?? new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const fechaHasta = hasta ?? new Date();

    const reportes = await this.prisma.reporteCiudadano.findMany({
      where: { fechaReporte: { gte: fechaDesde, lte: fechaHasta } },
      include: { municipio: true, categoria: true },
    });

    const grupos = new Map<string, typeof reportes>();
    for (const r of reportes) {
      const key = `${r.municipioId}-${r.categoriaId}-${r.clusterRecurrencia ?? 'general'}`;
      const list = grupos.get(key) ?? [];
      list.push(r);
      grupos.set(key, list);
    }

    const alertas = [];
    for (const [, items] of grupos) {
      if (items.length >= umbral) {
        const first = items[0];
        alertas.push({
          municipioId: toId(first.municipioId),
          municipioNombre: first.municipio?.nombre ?? 'Desconocido',
          categoriaId: first.categoriaId,
          categoriaNombre: first.categoria?.nombre ?? 'Sin categoria',
          cantidad: items.length,
          clusterRecurrencia: first.clusterRecurrencia,
          desde: fechaDesde,
          hasta: fechaHasta,
        });
      }
    }
    return alertas;
  }
}
