import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CatalogosService {
  constructor(private readonly prisma: PrismaService) {}

  findDependencias() {
    return this.prisma.dependencia.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    });
  }

  findCategorias() {
    return this.prisma.categoria.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    });
  }
}
