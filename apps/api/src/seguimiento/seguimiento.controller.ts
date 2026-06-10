import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { parseBigInt } from '../common/serialize.util';
import { SeguimientoService } from './seguimiento.service';

@ApiTags('seguimiento')
@ApiBearerAuth()
@Controller('seguimiento')
@UseGuards(RolesGuard)
@Roles(Rol.ESTATAL, Rol.ADMIN)
export class SeguimientoController {
  constructor(private readonly service: SeguimientoService) {}

  @Get('panel')
  panel() {
    return this.service.getPanel();
  }

  @Get('alertas')
  alertas() {
    return this.service.getAlertas();
  }

  @Get('municipio/:id')
  municipio(@Param('id') id: string) {
    return this.service.getMunicipioDetalle(parseBigInt(id));
  }

  @Get('asesores-candidatos')
  asesoresCandidatos() {
    return this.service.getAsesoresCandidatos();
  }

  @Get('asesores')
  asesores() {
    return this.service.getAsesores();
  }

  @Post('asesores')
  asignar(
    @Body() body: { asesorId: string; municipioId: string },
    @CurrentUser() user: Usuario,
  ) {
    return this.service.asignarAsesor(body, user);
  }

  @Patch('asesores/:id')
  actualizarAsesor(
    @Param('id') id: string,
    @Body() body: { activo?: boolean; evaluacionDesempeno?: number; notasEvaluacion?: string },
  ) {
    return this.service.actualizarAsesor(parseBigInt(id), body);
  }

  @Get('asesores/:id/cartera')
  cartera(@Param('id') id: string) {
    return this.service.getCarteraAsesor(parseBigInt(id));
  }
}
