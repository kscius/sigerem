import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AsistenteService } from '../ia/asistente.service';
import { IsString, MinLength } from 'class-validator';

class ConsultaDto {
  @IsString()
  @MinLength(3)
  pregunta!: string;
}

@ApiTags('asistente')
@Controller('asistente')
export class AsistenteController {
  constructor(private readonly asistente: AsistenteService) {}

  @Public()
  @Get('estado')
  estado() {
    return this.asistente.getEstado();
  }

  @Get('sugerencias')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  sugerencias() {
    return this.asistente.getSugerencias();
  }

  @Post('consulta')
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  consulta(@Body() dto: ConsultaDto) {
    return this.asistente.responder(dto.pregunta);
  }
}
