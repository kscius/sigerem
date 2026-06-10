import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { parseBigInt } from '../common/serialize.util';
import { AtenderReporteDto, CreateReporteDto, QueryReporteDto } from './dto/reporte.dto';
import { ReportesService } from './reportes.service';

@ApiTags('reportes')
@ApiBearerAuth()
@Controller('reportes')
@UseGuards(RolesGuard)
export class ReportesController {
  constructor(private readonly service: ReportesService) {}

  @Post()
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  create(@Body() dto: CreateReporteDto, @CurrentUser() user: Usuario) {
    return this.service.create(dto, user);
  }

  @Get()
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findAll(@CurrentUser() user: Usuario, @Query() query: QueryReporteDto) {
    return this.service.findAll(user, query);
  }

  @Get('graficos')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  graficos(@CurrentUser() user: Usuario) {
    return this.service.graficos(user);
  }

  @Get('recurrentes')
  @Roles(Rol.ESTATAL, Rol.ADMIN)
  recurrentes() {
    return this.service.recurrentes();
  }

  @Get(':id')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findOne(@Param('id') id: string, @CurrentUser() user: Usuario) {
    return this.service.findOne(parseBigInt(id), user);
  }

  @Patch(':id/atender')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  atender(
    @Param('id') id: string,
    @Body() dto: AtenderReporteDto,
    @CurrentUser() user: Usuario,
  ) {
    return this.service.atender(parseBigInt(id), dto, user);
  }
}
