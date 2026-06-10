import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TipoEvento, Usuario } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { AuditoriaService } from '../common/auditoria.service';
import { parseBigInt, toId } from '../common/serialize.util';
import { CatalogsService } from '../ia/catalogs.service';
import { PrismaService } from '../prisma/prisma.service';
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

@Injectable()
export class AdministracionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditoria: AuditoriaService,
    private readonly catalogs: CatalogsService,
  ) {}

  // --- Usuarios ---
  listUsuarios() {
    return this.prisma.usuario.findMany({
      orderBy: { email: 'asc' },
      select: {
        id: true,
        username: true,
        email: true,
        nombreCompleto: true,
        rol: true,
        municipioId: true,
        dependenciaId: true,
        isActive: true,
        ultimoAcceso: true,
      },
    }).then((rows) =>
      rows.map((r) => ({
        ...r,
        id: toId(r.id),
        municipioId: toId(r.municipioId),
      })),
    );
  }

  async createUsuario(dto: CreateUsuarioDto, admin: Usuario, ip?: string | null) {
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.usuario.create({
      data: {
        username: dto.username,
        email: dto.email,
        password: hash,
        nombreCompleto: dto.nombreCompleto,
        rol: dto.rol,
        municipioId: dto.municipioId ? parseBigInt(dto.municipioId) : undefined,
        dependenciaId: dto.dependenciaId,
      },
    });
    await this.auditoria.registrar({
      entidad: 'usuario',
      entidadId: user.id,
      tipoEvento: TipoEvento.ALTA_USUARIO,
      descripcion: `Usuario creado: ${user.email}`,
      usuario: admin,
      ip,
    });
    return { id: toId(user.id), email: user.email };
  }

  async updateUsuario(id: bigint, dto: UpdateUsuarioDto, admin: Usuario, ip?: string | null) {
    const { password, municipioId, ...rest } = dto;
    const data: Record<string, unknown> = { ...rest };
    if (password) data.password = await bcrypt.hash(password, 10);
    if (municipioId) data.municipioId = parseBigInt(municipioId);
    const user = await this.prisma.usuario.update({ where: { id }, data });
    await this.auditoria.registrar({
      entidad: 'usuario',
      entidadId: id,
      tipoEvento: TipoEvento.CAMBIO_ROL,
      descripcion: `Usuario actualizado: ${user.email}`,
      usuario: admin,
      ip,
    });
    return { id: toId(user.id) };
  }

  async resetPassword(id: bigint, admin: Usuario, ip?: string | null) {
    const temp = `Tmp${randomBytes(4).toString('hex')}!`;
    const hash = await bcrypt.hash(temp, 10);
    await this.prisma.usuario.update({ where: { id }, data: { password: hash } });
    await this.auditoria.registrar({
      entidad: 'usuario',
      entidadId: id,
      tipoEvento: TipoEvento.RESET_PASSWORD,
      descripcion: 'Password temporal generado',
      usuario: admin,
      ip,
    });
    return { passwordTemporal: temp };
  }

  async toggleActivo(id: bigint, admin: Usuario, ip?: string | null) {
    const user = await this.prisma.usuario.findUnique({ where: { id } });
    if (!user) throw new NotFoundException();
    const updated = await this.prisma.usuario.update({
      where: { id },
      data: { isActive: !user.isActive },
    });
    await this.auditoria.registrar({
      entidad: 'usuario',
      entidadId: id,
      tipoEvento: updated.isActive ? TipoEvento.ALTA_USUARIO : TipoEvento.BAJA_USUARIO,
      descripcion: `Usuario ${updated.isActive ? 'activado' : 'desactivado'}`,
      usuario: admin,
      ip,
    });
    return { isActive: updated.isActive };
  }

  async deleteUsuario(id: bigint) {
    await this.prisma.usuario.delete({ where: { id } });
    return { ok: true };
  }

  // --- Municipios ---
  listMunicipios(search?: string) {
    return this.prisma.municipio.findMany({
      where: search
        ? { OR: [{ nombre: { contains: search, mode: 'insensitive' } }, { claveInegi: { contains: search } }] }
        : undefined,
      orderBy: { nombre: 'asc' },
    });
  }

  createMunicipio(dto: CreateMunicipioDto) {
    return this.prisma.municipio.create({ data: dto });
  }

  updateMunicipio(id: bigint, dto: UpdateMunicipioDto) {
    return this.prisma.municipio.update({ where: { id }, data: dto });
  }

  async deleteMunicipio(id: bigint) {
    await this.prisma.municipio.update({ where: { id }, data: { activo: false } });
    return { ok: true };
  }

  // --- Categorias ---
  listCategorias() {
    return this.prisma.categoria.findMany({ orderBy: { nombre: 'asc' } });
  }

  async createCategoria(dto: CreateCategoriaDto) {
    const cat = await this.prisma.categoria.create({ data: dto });
    this.catalogs.invalidate();
    return cat;
  }

  async updateCategoria(id: number, dto: UpdateCategoriaDto) {
    const cat = await this.prisma.categoria.update({ where: { id }, data: dto });
    this.catalogs.invalidate();
    return cat;
  }

  async deleteCategoria(id: number) {
    await this.prisma.categoria.update({ where: { id }, data: { activo: false } });
    this.catalogs.invalidate();
    return { ok: true };
  }

  // --- Dependencias ---
  listDependenciasAdmin() {
    return this.prisma.dependencia.findMany({ orderBy: { nombre: 'asc' } });
  }

  createDependencia(dto: CreateDependenciaDto) {
    return this.prisma.dependencia.create({ data: dto });
  }

  updateDependencia(id: number, dto: UpdateDependenciaDto) {
    return this.prisma.dependencia.update({ where: { id }, data: dto });
  }

  async deleteDependencia(id: number) {
    await this.prisma.dependencia.update({ where: { id }, data: { activo: false } });
    return { ok: true };
  }

  // --- Configuracion ---
  getConfiguracion() {
    return this.prisma.configuracionSistema.findFirst();
  }

  async updateConfiguracion(dto: UpdateConfiguracionDto, admin: Usuario, ip?: string | null) {
    const existing = await this.prisma.configuracionSistema.findFirst();
    if (!existing) throw new BadRequestException('Configuracion no inicializada');
    const { umbralPrioridad, notificaciones, ...rest } = dto;
    const updated = await this.prisma.configuracionSistema.update({
      where: { id: existing.id },
      data: {
        ...rest,
        ...(umbralPrioridad !== undefined ? { umbralPrioridad: umbralPrioridad as object } : {}),
        ...(notificaciones !== undefined ? { notificaciones: notificaciones as object } : {}),
        actualizadoPorId: admin.id,
      },
    });
    await this.auditoria.registrar({
      entidad: 'configuracion',
      entidadId: BigInt(existing.id),
      tipoEvento: TipoEvento.CONFIG,
      descripcion: 'Configuracion del sistema actualizada',
      usuario: admin,
      ip,
      datosNuevos: dto as object,
    });
    this.catalogs.invalidate();
    return updated;
  }
}
