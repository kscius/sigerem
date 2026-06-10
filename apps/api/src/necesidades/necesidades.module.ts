import { Module } from '@nestjs/common';
import { NecesidadesController } from './necesidades.controller';
import { NecesidadesService } from './necesidades.service';

@Module({
  controllers: [NecesidadesController],
  providers: [NecesidadesService],
  exports: [NecesidadesService],
})
export class NecesidadesModule {}
