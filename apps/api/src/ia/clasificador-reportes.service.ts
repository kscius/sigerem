import { Injectable } from '@nestjs/common';
import { CatalogsService } from './catalogs.service';
import { NormalizerService } from './normalizer.service';

const URGENCIA_KEYWORDS: { prioridad: number; words: string[] }[] = [
  { prioridad: 1, words: ['colapso', 'emergencia', 'muerte', 'grave', 'peligro'] },
  { prioridad: 2, words: ['urgente', 'inmediato', 'riesgo'] },
  { prioridad: 3, words: ['falla', 'dano', 'roto', 'sin servicio'] },
  { prioridad: 4, words: ['problema', 'deficiencia', 'insuficiente'] },
  { prioridad: 5, words: ['solicitud', 'peticion', 'requiero'] },
];

@Injectable()
export class ClasificadorReportesService {
  constructor(
    private readonly normalizer: NormalizerService,
    private readonly catalogs: CatalogsService,
  ) {}

  async clasificar(descripcion: string) {
    await this.catalogs.load();
    const tokens = this.normalizer.tokenize(descripcion);
    const catalogos = this.catalogs.getCatalogos();

    let bestCat = { categoriaId: 0, score: 0, nombre: '' };
    for (const cat of catalogos) {
      const matches = tokens.filter((t) => cat.terminos.some((term) => term.includes(t) || t.includes(term)));
      const score = matches.length / Math.max(tokens.length, 1);
      if (score > bestCat.score) {
        bestCat = { categoriaId: cat.categoriaId, score, nombre: cat.categoriaNombre };
      }
    }

    let prioridad = 5;
    for (const rule of URGENCIA_KEYWORDS) {
      if (tokens.some((t) => rule.words.includes(t))) {
        prioridad = rule.prioridad;
        break;
      }
    }

    const confianza = Math.min(1, bestCat.score + (tokens.length > 3 ? 0.1 : 0));

    return {
      categoriaId: bestCat.categoriaId || null,
      categoriaNombre: bestCat.nombre || null,
      prioridad,
      confianza: Math.round(confianza * 100) / 100,
    };
  }
}
