import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { EstatusNecesidad, Prioridad } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateNecesidadDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  titulo!: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  descripcion!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  categoriaId!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  ubicacionDetalle?: string;

  @ApiPropertyOptional({ enum: Prioridad })
  @IsOptional()
  @IsEnum(Prioridad)
  prioridad?: Prioridad;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  programaSugeridoId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notas?: string;
}

export class UpdateNecesidadDto extends PartialType(CreateNecesidadDto) {}

export class QueryNecesidadDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;

  @ApiPropertyOptional({ enum: EstatusNecesidad })
  @IsOptional()
  @IsEnum(EstatusNecesidad)
  estatus?: EstatusNecesidad;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoriaId?: number;

  @ApiPropertyOptional({ enum: Prioridad })
  @IsOptional()
  @IsEnum(Prioridad)
  prioridad?: Prioridad;
}

export class TransicionNecesidadDto {
  @ApiProperty({ enum: EstatusNecesidad })
  @IsEnum(EstatusNecesidad)
  estatus!: EstatusNecesidad;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notas?: string;
}
