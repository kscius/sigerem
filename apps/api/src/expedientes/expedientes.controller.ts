import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuditoriaService } from '../common/auditoria.service';
import { parseBigInt } from '../common/serialize.util';
import {
  CambioEstatusExpedienteDto,
  CreateExpedienteDto,
  QueryExpedienteDto,
} from './dto/expediente.dto';
import { ExpedientesService } from './expedientes.service';

@ApiTags('expedientes')
@ApiBearerAuth()
@Controller('expedientes')
@UseGuards(RolesGuard)
export class ExpedientesController {
  constructor(private readonly service: ExpedientesService) {}

  @Get()
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findAll(@CurrentUser() user: Usuario, @Query() query: QueryExpedienteDto) {
    return this.service.findAll(user, query);
  }

  @Get(':id')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findOne(@Param('id') id: string, @CurrentUser() user: Usuario) {
    return this.service.findOne(parseBigInt(id), user);
  }

  @Post()
  @Roles(Rol.MUNICIPAL, Rol.ADMIN)
  create(@Body() dto: CreateExpedienteDto, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.create(dto, user, ip);
  }

  @Patch(':id/estatus')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  cambiarEstatus(
    @Param('id') id: string,
    @Body() dto: CambioEstatusExpedienteDto,
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.cambiarEstatus(parseBigInt(id), dto, user, ip);
  }
}
