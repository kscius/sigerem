import { Module } from '@nestjs/common';
import { IaModule } from '../ia/ia.module';
import { AsistenteController } from './asistente.controller';

@Module({
  imports: [IaModule],
  controllers: [AsistenteController],
})
export class AsistenteModule {}
