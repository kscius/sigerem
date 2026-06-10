import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstatusNecesidad, Prioridad } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateNecesidadDto {
  @ApiProperty()
  @IsString()
  @MinLength(5)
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

export class UpdateNecesidadDto extends CreateNecesidadDto {
  @ApiPropertyOptional({ enum: EstatusNecesidad })
  @IsOptional()
  @IsEnum(EstatusNecesidad)
  estatus?: EstatusNecesidad;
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
