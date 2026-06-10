import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuditoriaService } from '../common/auditoria.service';
import { BuscadorService } from '../ia/buscador.service';
import { NecesidadesService } from '../necesidades/necesidades.service';
import { PrismaService } from '../prisma/prisma.service';
import { BuscarDto, CrearNecesidadDesdeBusquedaDto } from './dto/buscar.dto';

@ApiTags('buscador')
@ApiBearerAuth()
@Controller('buscador')
@UseGuards(RolesGuard)
@Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
export class BuscadorController {
  constructor(
    private readonly buscador: BuscadorService,
    private readonly necesidades: NecesidadesService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('buscar')
  buscar(@Body() dto: BuscarDto) {
    return this.buscador.buscar(dto.texto, dto.municipioId);
  }

  @Post('crear-necesidad')
  async crearNecesidad(
    @Body() dto: CrearNecesidadDesdeBusquedaDto,
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    const resultado = await this.buscador.buscar(dto.texto, dto.municipioId);
    const programa = await this.prisma.programa.findUnique({
      where: { id: BigInt(dto.programaId) },
      include: { categorias: true },
    });
    const categoriaId = programa?.categorias[0]?.categoriaId ?? 1;
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.necesidades.create(
      {
        titulo: `Necesidad: ${dto.texto.slice(0, 100)}`,
        descripcion: dto.texto,
        categoriaId,
        municipioId: dto.municipioId,
        programaSugeridoId: dto.programaId,
        prioridad: resultado.resultados[0]?.prioridadSugerida,
      },
      user,
      ip,
    );
  }
}
