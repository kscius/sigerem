import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Rol } from '@prisma/client';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'municipal@sigerem.gob.mx' })
  @IsEmail()
  email!: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password!: string;
}

export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  username!: string;

  @ApiProperty()
  email!: string;

  @ApiPropertyOptional()
  nombreCompleto?: string | null;

  @ApiProperty({ enum: Rol })
  role!: Rol;

  @ApiProperty()
  isActive!: boolean;

  @ApiPropertyOptional()
  municipioId?: string | null;

  @ApiPropertyOptional()
  dependenciaId?: number | null;
}

export class CambiarPasswordDto {
  @ApiProperty()
  @IsString()
  @MinLength(6)
  passwordActual!: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  passwordNuevo!: string;
}

export class AuthResponseDto {
  @ApiProperty()
  access_token!: string;

  @ApiProperty()
  token_type!: string;

  @ApiProperty({ type: UserResponseDto })
  user!: UserResponseDto;
}
