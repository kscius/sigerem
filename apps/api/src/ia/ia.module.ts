import { Module } from '@nestjs/common';
import { AsistenteService } from './asistente.service';
import { BuscadorService } from './buscador.service';
import { CatalogsService } from './catalogs.service';
import { ClasificadorReportesService } from './clasificador-reportes.service';
import { DetectorPatronesService } from './detector-patrones.service';
import { IaEngineService } from './ia-engine.service';
import { NormalizerService } from './normalizer.service';

@Module({
  providers: [
    IaEngineService,
    NormalizerService,
    CatalogsService,
    BuscadorService,
    ClasificadorReportesService,
    DetectorPatronesService,
    AsistenteService,
  ],
  exports: [
    IaEngineService,
    NormalizerService,
    CatalogsService,
    BuscadorService,
    ClasificadorReportesService,
    DetectorPatronesService,
    AsistenteService,
  ],
})
export class IaModule {}
