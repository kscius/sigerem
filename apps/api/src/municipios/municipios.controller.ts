import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { parseBigInt } from '../common/serialize.util';
import { MunicipiosService } from './municipios.service';

@ApiTags('municipios')
@ApiBearerAuth()
@Controller('municipios')
@UseGuards(RolesGuard)
@Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
export class MunicipiosController {
  constructor(private readonly service: MunicipiosService) {}

  @Get()
  findAll(@CurrentUser() user: Usuario) {
    return this.service.findAll(user);
  }

  @Get('mapa')
  mapa(@CurrentUser() user: Usuario) {
    return this.service.getMapa(user);
  }

  @Get(':id/popup')
  popup(@Param('id') id: string, @CurrentUser() user: Usuario) {
    return this.service.getPopup(parseBigInt(id), user);
  }
}
