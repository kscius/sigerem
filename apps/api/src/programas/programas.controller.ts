import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { parseBigInt } from '../common/serialize.util';
import { CreateProgramaDto, QueryProgramaDto, UpdateProgramaDto } from './dto/programa.dto';
import { ProgramasService } from './programas.service';

@ApiTags('programas')
@ApiBearerAuth()
@Controller('programas')
@UseGuards(RolesGuard)
export class ProgramasController {
  constructor(private readonly service: ProgramasService) {}

  @Get()
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findAll(@Query() query: QueryProgramaDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  findOne(@Param('id') id: string) {
    return this.service.findOne(parseBigInt(id));
  }

  @Post()
  @Roles(Rol.ADMIN)
  create(@Body() dto: CreateProgramaDto, @CurrentUser() user: Usuario) {
    return this.service.create(dto, user);
  }

  @Patch(':id')
  @Roles(Rol.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateProgramaDto) {
    return this.service.update(parseBigInt(id), dto);
  }

  @Delete(':id')
  @Roles(Rol.ADMIN)
  remove(@Param('id') id: string) {
    return this.service.softDelete(parseBigInt(id));
  }
}
