import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuditoriaService } from '../common/auditoria.service';
import { parseBigInt } from '../common/serialize.util';
import {
  CreateNecesidadDto,
  QueryNecesidadDto,
  TransicionNecesidadDto,
  UpdateNecesidadDto,
} from './dto/necesidad.dto';
import { NecesidadesService } from './necesidades.service';

@ApiTags('necesidades')
@ApiBearerAuth()
@Controller('necesidades')
@UseGuards(RolesGuard)
export class NecesidadesController {
  constructor(private readonly service: NecesidadesService) {}

  @Get()
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findAll(@CurrentUser() user: Usuario, @Query() query: QueryNecesidadDto) {
    return this.service.findAll(user, query);
  }

  @Get(':id')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findOne(@Param('id') id: string, @CurrentUser() user: Usuario) {
    return this.service.findOne(parseBigInt(id), user);
  }

  @Post()
  @Roles(Rol.MUNICIPAL, Rol.ADMIN)
  create(@Body() dto: CreateNecesidadDto, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.create(dto, user, ip);
  }

  @Patch(':id')
  @Roles(Rol.MUNICIPAL, Rol.ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateNecesidadDto,
    @CurrentUser() user: Usuario,
  ) {
    return this.service.update(parseBigInt(id), dto, user);
  }

  @Patch(':id/transicion')
  @Roles(Rol.MUNICIPAL, Rol.ADMIN)
  transicion(
    @Param('id') id: string,
    @Body() dto: TransicionNecesidadDto,
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.transicion(parseBigInt(id), dto, user, ip);
  }

  @Delete(':id')
  @Roles(Rol.ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: Usuario) {
    return this.service.softDelete(parseBigInt(id), user);
  }
}
