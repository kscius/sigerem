import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TipoPrograma, Usuario } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toDecimalNumber, toId } from '../common/serialize.util';
import { CreateProgramaDto, QueryProgramaDto, UpdateProgramaDto } from './dto/programa.dto';

@Injectable()
export class ProgramasService {
  constructor(private readonly prisma: PrismaService) {}

  private map(p: {
    id: bigint;
    nombre: string;
    descripcion: string;
    tipo: TipoPrograma;
    dependenciaId: number;
    montoMaximo: Prisma.Decimal | null;
    vigenciaInicio: Date | null;
    vigenciaFin: Date | null;
    requisitos: string | null;
    criteriosElegibilidad: string | null;
    cobertura: string | null;
    activo: boolean;
    dependencia?: { id: number; nombre: string; siglas: string; nivel: string };
    categorias?: { categoria: { id: number; nombre: string; slug: string } }[];
    documentosRequeridos?: {
      id: bigint;
      nombre: string;
      descripcion: string | null;
      obligatorio: boolean;
      orden: number;
    }[];
  }) {
    return {
      id: toId(p.id),
      nombre: p.nombre,
      descripcion: p.descripcion,
      tipo: p.tipo,
      dependenciaId: p.dependenciaId,
      dependencia: p.dependencia,
      montoMaximo: toDecimalNumber(p.montoMaximo),
      vigenciaInicio: p.vigenciaInicio,
      vigenciaFin: p.vigenciaFin,
      requisitos: p.requisitos,
      criteriosElegibilidad: p.criteriosElegibilidad,
      cobertura: p.cobertura,
      activo: p.activo,
      categorias: p.categorias?.map((c) => c.categoria) ?? [],
      documentosRequeridos: p.documentosRequeridos?.map((d) => ({
        id: toId(d.id),
        nombre: d.nombre,
        descripcion: d.descripcion,
        obligatorio: d.obligatorio,
        orden: d.orden,
      })),
    };
  }

  async findAll(query: QueryProgramaDto) {
    const where: Prisma.ProgramaWhereInput = {};
    if (query.tipo) where.tipo = query.tipo;
    if (query.dependenciaId) where.dependenciaId = query.dependenciaId;
    if (query.activo !== undefined) where.activo = query.activo;
    if (query.search) {
      where.OR = [
        { nombre: { contains: query.search, mode: 'insensitive' } },
        { descripcion: { contains: query.search, mode: 'insensitive' } },
        { requisitos: { contains: query.search, mode: 'insensitive' } },
        { dependencia: { nombre: { contains: query.search, mode: 'insensitive' } } },
        { dependencia: { siglas: { contains: query.search, mode: 'insensitive' } } },
      ];
    }
    const rows = await this.prisma.programa.findMany({
      where,
      orderBy: { nombre: 'asc' },
      include: {
        dependencia: { select: { id: true, nombre: true, siglas: true, nivel: true } },
        categorias: { include: { categoria: true } },
      },
    });
    return rows.map((r) => this.map(r));
  }

  async findOne(id: bigint) {
    const row = await this.prisma.programa.findUnique({
      where: { id },
      include: {
        dependencia: true,
        categorias: { include: { categoria: true } },
        documentosRequeridos: { orderBy: { orden: 'asc' } },
      },
    });
    if (!row) throw new NotFoundException('Programa no encontrado');
    return this.map(row);
  }

  async create(dto: CreateProgramaDto, _user: Usuario) {
    const { categoriaIds, ...data } = dto;
    const row = await this.prisma.programa.create({
      data: {
        ...data,
        montoMaximo: data.montoMaximo,
        vigenciaInicio: data.vigenciaInicio ? new Date(data.vigenciaInicio) : undefined,
        vigenciaFin: data.vigenciaFin ? new Date(data.vigenciaFin) : undefined,
        categorias: categoriaIds?.length
          ? { create: categoriaIds.map((categoriaId) => ({ categoriaId })) }
          : undefined,
      },
      include: {
        dependencia: true,
        categorias: { include: { categoria: true } },
        documentosRequeridos: true,
      },
    });
    return this.map(row);
  }

  async update(id: bigint, dto: UpdateProgramaDto) {
    await this.findOne(id);
    const { categoriaIds, ...data } = dto;
    if (categoriaIds) {
      await this.prisma.programaCategoria.deleteMany({ where: { programaId: id } });
      if (categoriaIds.length) {
        await this.prisma.programaCategoria.createMany({
          data: categoriaIds.map((categoriaId) => ({ programaId: id, categoriaId })),
        });
      }
    }
    const row = await this.prisma.programa.update({
      where: { id },
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion,
        tipo: data.tipo,
        dependenciaId: data.dependenciaId,
        montoMaximo: data.montoMaximo,
        vigenciaInicio: data.vigenciaInicio ? new Date(data.vigenciaInicio) : undefined,
        vigenciaFin: data.vigenciaFin ? new Date(data.vigenciaFin) : undefined,
        requisitos: data.requisitos,
        criteriosElegibilidad: data.criteriosElegibilidad,
        cobertura: data.cobertura,
        activo: data.activo,
      },
      include: {
        dependencia: true,
        categorias: { include: { categoria: true } },
        documentosRequeridos: true,
      },
    });
    return this.map(row);
  }

  async softDelete(id: bigint) {
    await this.findOne(id);
    return this.update(id, { activo: false });
  }
}
