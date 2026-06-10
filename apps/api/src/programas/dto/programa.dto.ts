import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { TipoPrograma } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateProgramaDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  nombre!: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  descripcion!: string;

  @ApiProperty({ enum: TipoPrograma })
  @IsEnum(TipoPrograma)
  tipo!: TipoPrograma;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  dependenciaId!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  montoMaximo?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  vigenciaInicio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  vigenciaFin?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  requisitos?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  criteriosElegibilidad?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  cobertura?: string;

  @ApiPropertyOptional({ type: [Number] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  categoriaIds?: number[];
}

export class UpdateProgramaDto extends PartialType(CreateProgramaDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class QueryProgramaDto {
  @ApiPropertyOptional({ enum: TipoPrograma })
  @IsOptional()
  @IsEnum(TipoPrograma)
  tipo?: TipoPrograma;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  dependenciaId?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  activo?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
