import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstatusReporte } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsNumber, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateReporteDto {
  @ApiProperty()
  @IsString()
  @MinLength(10)
  descripcion!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;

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

export class QueryReporteDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoriaId?: number;

  @ApiPropertyOptional({ enum: EstatusReporte })
  @IsOptional()
  @IsEnum(EstatusReporte)
  estatus?: EstatusReporte;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  prioridad?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  desde?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  hasta?: string;
}

export class AtenderReporteDto {
  @ApiProperty({ enum: EstatusReporte })
  @IsEnum(EstatusReporte)
  estatus!: EstatusReporte;
}
