import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  MinLength,
} from 'class-validator';

export class CreateProgramaDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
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
  cobertura?: string;

  @ApiPropertyOptional({ type: [Number] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  categoriaIds?: number[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
