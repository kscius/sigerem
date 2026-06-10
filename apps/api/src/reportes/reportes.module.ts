import { Module } from '@nestjs/common';
import { IaModule } from '../ia/ia.module';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

@Module({
  imports: [IaModule],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
