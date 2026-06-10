import { Injectable } from '@nestjs/common';
import { DisponibilidadAsistente } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CatalogsService } from './catalogs.service';
import { NormalizerService } from './normalizer.service';

@Injectable()
export class AsistenteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly normalizer: NormalizerService,
    private readonly catalogs: CatalogsService,
  ) {}

  async getEstado() {
    const config = await this.prisma.configuracionSistema.findFirst();
    const disponible = config?.asistenteDisponibilidad === DisponibilidadAsistente.ACTIVO;
    return {
      disponible,
      motivo: disponible ? undefined : 'El asistente esta en mantenimiento',
    };
  }

  async getSugerencias() {
    await this.catalogs.load();
    return this.catalogs
      .getFaq()
      .slice(0, 8)
      .map((f) => f.pregunta);
  }

  async responder(pregunta: string) {
    const estado = await this.getEstado();
    if (!estado.disponible) {
      return {
        respuestas: [
          {
            respuesta: 'El asistente virtual no esta disponible en este momento. Intente mas tarde.',
            score: 1,
          },
        ],
        estado,
      };
    }

    await this.catalogs.load();
    const tokens = this.normalizer.tokenize(pregunta);
    const faq = this.catalogs.getFaq();

    const scored = faq
      .map((entry) => {
        const keywords = entry.palabrasClave.map((k) => this.normalizer.normalize(k));
        const matches = tokens.filter((t) =>
          keywords.some((k) => k.includes(t) || t.includes(k)),
        );
        const score = matches.length / Math.max(keywords.length, 1);
        return { pregunta: entry.pregunta, respuesta: entry.respuesta, tema: entry.tema, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (scored.length === 0 || scored[0].score < 0.15) {
      return {
        respuestas: [
          {
            respuesta:
              'No encontré una respuesta exacta. Puede consultar el catalogo de programas o contactar a su enlace municipal.',
            score: 0,
          },
        ],
        estado,
      };
    }

    return { respuestas: scored, estado };
  }
}
