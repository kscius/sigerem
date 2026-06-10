import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstatusExpediente } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateExpedienteDto {
  @ApiProperty()
  @IsString()
  programaId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  necesidadId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipioId?: string;
}

export class UpdateEstatusExpedienteDto {
  @ApiProperty({ enum: EstatusExpediente })
  @IsEnum(EstatusExpediente)
  estatus!: EstatusExpediente;
}
