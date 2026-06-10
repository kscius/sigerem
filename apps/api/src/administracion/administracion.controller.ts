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
import { AdministracionService } from './administracion.service';
import {
  CreateCategoriaDto,
  CreateDependenciaDto,
  CreateMunicipioDto,
  CreateUsuarioDto,
  UpdateCategoriaDto,
  UpdateConfiguracionDto,
  UpdateDependenciaDto,
  UpdateMunicipioDto,
  UpdateUsuarioDto,
} from './dto/admin.dto';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@UseGuards(RolesGuard)
@Roles(Rol.ADMIN)
export class AdministracionController {
  constructor(private readonly service: AdministracionService) {}

  @Get('usuarios')
  usuarios() {
    return this.service.listUsuarios();
  }

  @Post('usuarios')
  createUsuario(@Body() dto: CreateUsuarioDto, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.createUsuario(dto, user, ip);
  }

  @Patch('usuarios/:id')
  updateUsuario(
    @Param('id') id: string,
    @Body() dto: UpdateUsuarioDto,
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.updateUsuario(parseBigInt(id), dto, user, ip);
  }

  @Patch('usuarios/:id/reset-password')
  resetPassword(@Param('id') id: string, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.resetPassword(parseBigInt(id), user, ip);
  }

  @Patch('usuarios/:id/toggle-activo')
  toggleActivo(@Param('id') id: string, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.toggleActivo(parseBigInt(id), user, ip);
  }

  @Delete('usuarios/:id')
  deleteUsuario(@Param('id') id: string) {
    return this.service.deleteUsuario(parseBigInt(id));
  }

  @Get('municipios')
  municipios(@Query('search') search?: string) {
    return this.service.listMunicipios(search);
  }

  @Post('municipios')
  createMunicipio(@Body() dto: CreateMunicipioDto) {
    return this.service.createMunicipio(dto);
  }

  @Patch('municipios/:id')
  updateMunicipio(@Param('id') id: string, @Body() dto: UpdateMunicipioDto) {
    return this.service.updateMunicipio(parseBigInt(id), dto);
  }

  @Delete('municipios/:id')
  deleteMunicipio(@Param('id') id: string) {
    return this.service.deleteMunicipio(parseBigInt(id));
  }

  @Get('categorias')
  categorias() {
    return this.service.listCategorias();
  }

  @Post('categorias')
  createCategoria(@Body() dto: CreateCategoriaDto) {
    return this.service.createCategoria(dto);
  }

  @Patch('categorias/:id')
  updateCategoria(@Param('id') id: string, @Body() dto: UpdateCategoriaDto) {
    return this.service.updateCategoria(Number(id), dto);
  }

  @Delete('categorias/:id')
  deleteCategoria(@Param('id') id: string) {
    return this.service.deleteCategoria(Number(id));
  }

  @Get('dependencias')
  dependencias() {
    return this.service.listDependenciasAdmin();
  }

  @Post('dependencias')
  createDependencia(@Body() dto: CreateDependenciaDto) {
    return this.service.createDependencia(dto);
  }

  @Patch('dependencias/:id')
  updateDependencia(@Param('id') id: string, @Body() dto: UpdateDependenciaDto) {
    return this.service.updateDependencia(Number(id), dto);
  }

  @Delete('dependencias/:id')
  deleteDependencia(@Param('id') id: string) {
    return this.service.deleteDependencia(Number(id));
  }

  @Get('configuracion')
  configuracion() {
    return this.service.getConfiguracion();
  }

  @Patch('configuracion')
  updateConfiguracion(
    @Body() dto: UpdateConfiguracionDto,
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.updateConfiguracion(dto, user, ip);
  }
}
