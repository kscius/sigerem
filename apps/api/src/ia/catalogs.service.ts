import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NormalizerService } from './normalizer.service';

interface CatalogoCache {
  categoriaId: number;
  categoriaNombre: string;
  terminos: string[];
}

@Injectable()
export class CatalogsService implements OnModuleInit {
  private catalogos: CatalogoCache[] = [];
  private faq: { id: number; pregunta: string; respuesta: string; palabrasClave: string[]; tema: string }[] = [];
  private loadedAt = 0;
  private readonly ttlMs = 5 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly normalizer: NormalizerService,
  ) {}

  async onModuleInit() {
    await this.load();
  }

  async load(force = false) {
    if (!force && Date.now() - this.loadedAt < this.ttlMs && this.catalogos.length) return;
    const rows = await this.prisma.catalogoSemantico.findMany({
      where: { activo: true },
      include: { categoria: true },
    });
    this.catalogos = rows.map((r) => ({
      categoriaId: r.categoriaId,
      categoriaNombre: r.categoria.nombre,
      terminos: r.terminos.map((t) => this.normalizer.normalize(t)),
    }));
    this.faq = await this.prisma.entradaFAQ.findMany({
      where: { activo: true },
      orderBy: { orden: 'asc' },
    });
    this.loadedAt = Date.now();
  }

  getCatalogos() {
    return this.catalogos;
  }

  getFaq() {
    return this.faq;
  }

  invalidate() {
    this.loadedAt = 0;
  }
}
