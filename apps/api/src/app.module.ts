import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AdministracionModule } from './administracion/administracion.module';
import { AsistenteModule } from './asistente/asistente.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { BuscadorModule } from './buscador/buscador.module';
import { CatalogosModule } from './catalogos/catalogos.module';
import { CommonModule } from './common/common.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { DocumentosModule } from './documentos/documentos.module';
import { ExpedientesModule } from './expedientes/expedientes.module';
import { HealthModule } from './health/health.module';
import { IaModule } from './ia/ia.module';
import { MunicipiosModule } from './municipios/municipios.module';
import { NecesidadesModule } from './necesidades/necesidades.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProgramasModule } from './programas/programas.module';
import { ReportesModule } from './reportes/reportes.module';
import { SeguimientoModule } from './seguimiento/seguimiento.module';
import { UploadModule } from './upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    PrismaModule,
    CommonModule,
    UploadModule,
    HealthModule,
    AuthModule,
    IaModule,
    CatalogosModule,
    MunicipiosModule,
    DashboardModule,
    ProgramasModule,
    NecesidadesModule,
    ExpedientesModule,
    DocumentosModule,
    BuscadorModule,
    ReportesModule,
    AsistenteModule,
    SeguimientoModule,
    AdministracionModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
