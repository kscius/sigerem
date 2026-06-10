import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { EstadoDocumento, Rol, TipoEvento, Usuario } from '@prisma/client';
import { readFileSync } from 'fs';
import { join } from 'path';
import { AuditoriaService } from '../common/auditoria.service';
import { ScopeService } from '../common/scope.service';
import { parseBigInt, toId } from '../common/serialize.util';
import { ExpedientesService } from '../expedientes/expedientes.service';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class DocumentosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scope: ScopeService,
    private readonly auditoria: AuditoriaService,
    private readonly expedientes: ExpedientesService,
    private readonly uploadService: UploadService,
  ) {}

  private mapDoc(d: {
    id: bigint;
    nombre: string;
    estado: EstadoDocumento;
    observacion: string | null;
    archivo: string | null;
    formato: string | null;
    tamanoBytes: number | null;
    fechaCarga: Date | null;
    documentoRequeridoId: bigint | null;
  }) {
    return {
      id: toId(d.id),
      nombre: d.nombre,
      estado: d.estado,
      observacion: d.observacion,
      archivo: d.archivo,
      formato: d.formato,
      tamanoBytes: d.tamanoBytes,
      fechaCarga: d.fechaCarga,
      documentoRequeridoId: toId(d.documentoRequeridoId),
    };
  }

  async listByExpediente(expedienteId: bigint, user: Usuario) {
    await this.scope.getExpedienteOrThrow(expedienteId, user);
    const rows = await this.prisma.documento.findMany({
      where: { expedienteId },
      orderBy: { creadoEn: 'asc' },
    });
    return rows.map((d) => this.mapDoc(d));
  }

  async uploadDocumento(
    expedienteId: bigint,
    file: Express.Multer.File,
    body: { nombre?: string; documentoRequeridoId?: string },
    user: Usuario,
    ip?: string | null,
  ) {
    const expediente = await this.scope.getExpedienteOrThrow(expedienteId, user);
    if (user.rol === Rol.ESTATAL) {
      throw new ForbiddenException('El rol estatal no puede cargar documentos');
    }
    const magicBuffer = file.buffer ?? readFileSync(file.path);
    UploadService.validateUpload(file.mimetype, file.size, magicBuffer);

    const doc = await this.prisma.documento.create({
      data: {
        expedienteId,
        documentoRequeridoId: body.documentoRequeridoId
          ? parseBigInt(body.documentoRequeridoId)
          : undefined,
        nombre: body.nombre ?? file.originalname,
        archivo: join(this.uploadService.uploadDir, file.filename),
        formato: UploadService.formatoFromMime(file.mimetype),
        tamanoBytes: file.size,
        estado: EstadoDocumento.CARGADO,
        cargadoPorId: user.id,
        fechaCarga: new Date(),
      },
    });

    await this.expedientes.recalcularAvance(expedienteId);
    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: expedienteId,
      tipoEvento: TipoEvento.CARGAR_DOC,
      descripcion: `Documento cargado: ${doc.nombre}`,
      usuario: user,
      ip,
      datosNuevos: { documentoId: toId(doc.id), nombre: doc.nombre },
    });

    return this.mapDoc(doc);
  }

  async solicitarRevision(id: bigint, user: Usuario, ip?: string | null) {
    const doc = await this.getDocWithAccess(id, user);
    if (user.rol !== Rol.MUNICIPAL) {
      throw new ForbiddenException('Solo el municipio puede solicitar revision');
    }
    const updated = await this.prisma.documento.update({
      where: { id },
      data: { estado: EstadoDocumento.EN_REVISION, fechaRevision: new Date() },
    });
    await this.expedientes.recalcularAvance(doc.expedienteId);
    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: doc.expedienteId,
      tipoEvento: TipoEvento.SOLICITAR_REVISION,
      descripcion: `Revision solicitada: ${doc.nombre}`,
      usuario: user,
      ip,
    });
    return this.mapDoc(updated);
  }

  async validar(id: bigint, user: Usuario, ip?: string | null) {
    if (user.rol === Rol.MUNICIPAL) {
      throw new ForbiddenException('El municipio no puede validar documentos');
    }
    const doc = await this.getDocWithAccess(id, user);
    const updated = await this.prisma.documento.update({
      where: { id },
      data: {
        estado: EstadoDocumento.VALIDADO,
        validadoPorId: user.id,
        fechaRevision: new Date(),
        observacion: null,
      },
    });
    await this.expedientes.recalcularAvance(doc.expedienteId);
    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: doc.expedienteId,
      tipoEvento: TipoEvento.VALIDAR,
      descripcion: `Documento validado: ${doc.nombre}`,
      usuario: user,
      ip,
    });
    return this.mapDoc(updated);
  }

  async observar(id: bigint, observacion: string, user: Usuario, ip?: string | null) {
    if (user.rol === Rol.MUNICIPAL) {
      throw new ForbiddenException('El municipio no puede observar documentos');
    }
    if (!observacion?.trim()) {
      throw new BadRequestException('La observacion es requerida');
    }
    const doc = await this.getDocWithAccess(id, user);
    const updated = await this.prisma.documento.update({
      where: { id },
      data: {
        estado: EstadoDocumento.OBSERVADO,
        observacion,
        fechaRevision: new Date(),
      },
    });
    await this.expedientes.recalcularAvance(doc.expedienteId);
    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: doc.expedienteId,
      tipoEvento: TipoEvento.OBSERVAR,
      descripcion: `Documento observado: ${doc.nombre}`,
      usuario: user,
      ip,
      datosNuevos: { observacion },
    });
    return this.mapDoc(updated);
  }

  async eliminar(id: bigint, user: Usuario, ip?: string | null) {
    const doc = await this.getDocWithAccess(id, user);
    if (doc.estado === EstadoDocumento.VALIDADO) {
      throw new BadRequestException('No se puede eliminar un documento validado');
    }
    if (user.rol === Rol.ESTATAL) {
      throw new ForbiddenException('El rol estatal no puede eliminar documentos');
    }
    await this.prisma.documento.delete({ where: { id } });
    await this.expedientes.recalcularAvance(doc.expedienteId);
    await this.auditoria.registrar({
      entidad: 'expediente',
      entidadId: doc.expedienteId,
      tipoEvento: TipoEvento.ELIMINAR_DOC,
      descripcion: `Documento eliminado: ${doc.nombre}`,
      usuario: user,
      ip,
    });
    return { ok: true };
  }

  async download(id: bigint, user: Usuario) {
    const doc = await this.getDocWithAccess(id, user);
    if (!doc.archivo) throw new BadRequestException('El documento no tiene archivo');
    return this.uploadService.openFile(doc.archivo, doc.nombre);
  }

  private async getDocWithAccess(id: bigint, user: Usuario) {
    const doc = await this.prisma.documento.findUnique({ where: { id } });
    if (!doc) throw new BadRequestException('Documento no encontrado');
    await this.scope.getExpedienteOrThrow(doc.expedienteId, user);
    return doc;
  }
}
