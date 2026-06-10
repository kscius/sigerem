import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class BuscarDto {
  @ApiProperty()
  @IsString()
  @MinLength(5)
  texto!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;
}

export class CrearNecesidadDesdeBusquedaDto {
  @ApiProperty()
  @IsString()
  programaId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  texto!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;
}
