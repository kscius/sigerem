import { Module } from '@nestjs/common';
import { ExpedientesModule } from '../expedientes/expedientes.module';
import { DocumentosController } from './documentos.controller';
import { DocumentosService } from './documentos.service';

@Module({
  imports: [ExpedientesModule],
  controllers: [DocumentosController],
  providers: [DocumentosService],
})
export class DocumentosModule {}
