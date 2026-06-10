import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { DisponibilidadAsistente, NivelDependencia, NivelRezago, Rol } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUsuarioDto {
  @ApiProperty()
  @IsString()
  username!: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombreCompleto?: string;

  @ApiProperty({ enum: Rol })
  @IsEnum(Rol)
  rol!: Rol;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  dependenciaId?: number;
}

export class UpdateUsuarioDto extends PartialType(CreateUsuarioDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateMunicipioDto {
  @ApiProperty()
  @IsString()
  claveInegi!: string;

  @ApiProperty()
  @IsString()
  nombre!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  region?: string;

  @ApiProperty({ enum: NivelRezago })
  @IsEnum(NivelRezago)
  nivelRezago!: NivelRezago;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  poblacion?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitud?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitud?: number;
}

export class UpdateMunicipioDto extends PartialType(CreateMunicipioDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class CreateCategoriaDto {
  @ApiProperty()
  @IsString()
  nombre!: string;

  @ApiProperty()
  @IsString()
  slug!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;
}

export class UpdateCategoriaDto extends PartialType(CreateCategoriaDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class CreateDependenciaDto {
  @ApiProperty()
  @IsString()
  nombre!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(20)
  siglas!: string;

  @ApiProperty({ enum: NivelDependencia })
  @IsEnum(NivelDependencia)
  nivel!: NivelDependencia;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;
}

export class UpdateDependenciaDto extends PartialType(CreateDependenciaDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class UpdateConfiguracionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombreInstitucion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  periodoFiscal?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  plazoAlertaEstancadoDias?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  plazoAlertaCierreDias?: number;

  @ApiPropertyOptional()
  @IsOptional()
  umbralPrioridad?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  notificaciones?: Record<string, unknown>;

  @ApiPropertyOptional({ enum: DisponibilidadAsistente })
  @IsOptional()
  @IsEnum(DisponibilidadAsistente)
  asistenteDisponibilidad?: DisponibilidadAsistente;
}

export class CambiarPasswordDto {
  @ApiProperty()
  @IsString()
  passwordActual!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  passwordNuevo!: string;
}
