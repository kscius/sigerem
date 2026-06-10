import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Rol, Usuario } from '@prisma/client';
import { Request } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuditoriaService } from '../common/auditoria.service';
import { parseBigInt } from '../common/serialize.util';
import { UploadService } from '../upload/upload.service';
import { DocumentosService } from './documentos.service';

@ApiTags('documentos')
@ApiBearerAuth()
@Controller()
@UseGuards(RolesGuard)
export class DocumentosController {
  constructor(private readonly service: DocumentosService) {}

  @Get('expedientes/:id/documentos')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  list(@Param('id') expedienteId: string, @CurrentUser() user: Usuario) {
    return this.service.listByExpediente(parseBigInt(expedienteId), user);
  }

  @Post('expedientes/:id/documentos')
  @Roles(Rol.MUNICIPAL, Rol.ADMIN)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      ...UploadService.multerOptions(process.env.UPLOAD_DIR ?? './uploads'),
    }),
  )
  uploadDocumento(
    @Param('id') expedienteId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { nombre?: string; documentoRequeridoId?: string },
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    if (!file) throw new BadRequestException('Archivo requerido');
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.uploadDocumento(parseBigInt(expedienteId), file, body, user, ip);
  }

  @Patch('documentos/:id/solicitar-revision')
  @Roles(Rol.MUNICIPAL)
  solicitarRevision(@Param('id') id: string, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.solicitarRevision(parseBigInt(id), user, ip);
  }

  @Patch('documentos/:id/validar')
  @Roles(Rol.ESTATAL, Rol.ADMIN)
  validar(@Param('id') id: string, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.validar(parseBigInt(id), user, ip);
  }

  @Patch('documentos/:id/observar')
  @Roles(Rol.ESTATAL, Rol.ADMIN)
  observar(
    @Param('id') id: string,
    @Body('observacion') observacion: string,
    @CurrentUser() user: Usuario,
    @Req() req: Request,
  ) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.observar(parseBigInt(id), observacion, user, ip);
  }

  @Delete('documentos/:id')
  @Roles(Rol.MUNICIPAL, Rol.ADMIN)
  eliminar(@Param('id') id: string, @CurrentUser() user: Usuario, @Req() req: Request) {
    const ip = AuditoriaService.extractIp(req.headers, req.ip);
    return this.service.eliminar(parseBigInt(id), user, ip);
  }

  @Get('documentos/:id/archivo')
  @Roles(Rol.MUNICIPAL, Rol.ESTATAL, Rol.ADMIN)
  async download(@Param('id') id: string, @CurrentUser() user: Usuario): Promise<StreamableFile> {
    return this.service.download(parseBigInt(id), user);
  }
}
