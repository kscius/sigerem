import { Global, Module } from '@nestjs/common';
import { AuditoriaService } from './auditoria.service';
import { ScopeService } from './scope.service';

@Global()
@Module({
  providers: [ScopeService, AuditoriaService],
  exports: [ScopeService, AuditoriaService],
})
export class CommonModule {}
