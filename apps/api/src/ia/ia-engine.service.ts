import { Injectable } from '@nestjs/common';
import { AsistenteService } from './asistente.service';
import { BuscadorService } from './buscador.service';
import { ClasificadorReportesService } from './clasificador-reportes.service';
import { DetectorPatronesService } from './detector-patrones.service';

@Injectable()
export class IaEngineService {
  constructor(
    readonly buscador: BuscadorService,
    readonly clasificador: ClasificadorReportesService,
    readonly patrones: DetectorPatronesService,
    readonly asistente: AsistenteService,
  ) {}
}
