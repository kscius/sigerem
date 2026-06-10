import { Module } from '@nestjs/common';
import { IaModule } from '../ia/ia.module';
import { NecesidadesModule } from '../necesidades/necesidades.module';
import { BuscadorController } from './buscador.controller';

@Module({
  imports: [IaModule, NecesidadesModule],
  controllers: [BuscadorController],
})
export class BuscadorModule {}
