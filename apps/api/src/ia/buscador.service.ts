import { Injectable } from '@nestjs/common';
import { Prioridad } from '@prisma/client';
import { toDecimalNumber, toId } from '../common/serialize.util';
import { PrismaService } from '../prisma/prisma.service';
import { CatalogsService } from './catalogs.service';
import { NormalizerService } from './normalizer.service';

@Injectable()
export class BuscadorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly normalizer: NormalizerService,
    private readonly catalogs: CatalogsService,
  ) {}

  async buscar(texto: string, _municipioId?: string) {
    await this.catalogs.load();
    const tokens = this.normalizer.tokenize(texto);
    const catalogos = this.catalogs.getCatalogos();

    const categoriasDetectadas = catalogos
      .map((cat) => {
        const matchedTerminos = cat.terminos.filter((term) =>
          tokens.some((t) => term.includes(t) || t.includes(term)),
        );
        // Una coincidencia firme de termino ya es senal fuerte; saturamos rapido
        // para no diluir el puntaje con la longitud de la consulta.
        const score =
          matchedTerminos.length === 0 ? 0 : Math.min(1, 0.6 + 0.2 * (matchedTerminos.length - 1));
        return { categoriaId: cat.categoriaId, nombre: cat.categoriaNombre, score, matches: matchedTerminos };
      })
      .filter((c) => c.score > 0)
      .sort((a, b) => b.score - a.score);

    const programas = await this.prisma.programa.findMany({
      where: { activo: true },
      include: {
        dependencia: true,
        categorias: { include: { categoria: true } },
      },
    });

    const now = new Date();
    const resultados = programas
      .map((p) => {
        const catIds = p.categorias.map((c) => c.categoriaId);
        const coincidencias = categoriasDetectadas.filter((c) => catIds.includes(c.categoriaId));
        let matchScore: number;
        if (coincidencias.length > 0) {
          // Tomamos la categoria mas fuerte y la modulamos por la cobertura
          // (cuantas de las categorias del programa son relevantes).
          const best = Math.max(...coincidencias.map((c) => c.score));
          const coverage = coincidencias.length / Math.max(catIds.length, 1);
          matchScore = Math.min(1, best * (0.75 + 0.25 * coverage));
        } else {
          // Sin categoria: coincidencia por nombre, acotada por debajo de un match real.
          const nombreNorm = this.normalizer.normalize(p.nombre);
          const hits = tokens.filter((t) => nombreNorm.includes(t)).length;
          matchScore = hits === 0 ? 0 : Math.min(0.6, 0.3 + 0.15 * hits);
        }

        const vigente =
          (!p.vigenciaFin || p.vigenciaFin >= now) &&
          (!p.vigenciaInicio || p.vigenciaInicio <= now);
        const factorVigencia = vigente ? 1 : 0.5;
        const porcentaje = Math.min(100, Math.round(matchScore * factorVigencia * 100));

        return {
          programaId: toId(p.id),
          nombre: p.nombre,
          tipo: p.tipo,
          dependencia: p.dependencia,
          montoMaximo: toDecimalNumber(p.montoMaximo),
          vigenciaInicio: p.vigenciaInicio,
          vigenciaFin: p.vigenciaFin,
          porcentaje,
          categoriasCoincidentes: coincidencias.map((c) => c.nombre),
          prioridadSugerida: porcentaje >= 70 ? Prioridad.ALTA : porcentaje >= 40 ? Prioridad.MEDIA : Prioridad.BAJA,
        };
      })
      .filter((r) => r.porcentaje > 0)
      .sort((a, b) => b.porcentaje - a.porcentaje);

    return {
      texto,
      tokens,
      categoriasDetectadas: categoriasDetectadas.map((c) => ({
        categoriaId: c.categoriaId,
        nombre: c.nombre,
        score: Math.round(c.score * 100),
      })),
      resultados,
    };
  }
}
