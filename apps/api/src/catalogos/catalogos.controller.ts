import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CatalogosService } from './catalogos.service';

@ApiTags('catalogos')
@ApiBearerAuth()
@Controller()
@UseGuards(RolesGuard)
export class CatalogosController {
  constructor(private readonly service: CatalogosService) {}

  @Get('dependencias')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  dependencias() {
    return this.service.findDependencias();
  }

  @Get('categorias')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  categorias() {
    return this.service.findCategorias();
  }
}
