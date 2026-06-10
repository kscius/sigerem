import { Controller, Get, Header, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(RolesGuard)
@Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
export class DashboardController {
  constructor(private readonly dashboard: DashboardService) {}

  @Get('resumen')
  resumen(@CurrentUser() user: Usuario) {
    return this.dashboard.getResumen(user);
  }

  @Get('graficos')
  graficos(@CurrentUser() user: Usuario) {
    return this.dashboard.getGraficos(user);
  }

  @Get('municipios-prioritarios')
  @Roles(Rol.ESTATAL, Rol.ADMIN)
  municipiosPrioritarios(@CurrentUser() user: Usuario) {
    return this.dashboard.getMunicipiosPrioritarios(user);
  }

  @Get('exportar')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="dashboard-resumen.csv"')
  exportar(@CurrentUser() user: Usuario) {
    return this.dashboard.exportarCsv(user);
  }
}
