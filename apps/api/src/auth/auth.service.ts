import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Usuario } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, UserResponseDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  toUserResponse(user: Usuario): UserResponseDto {
    return {
      id: user.id.toString(),
      username: user.username,
      email: user.email,
      nombreCompleto: user.nombreCompleto,
      role: user.rol,
      isActive: user.isActive,
      municipioId: user.municipioId?.toString() ?? null,
      dependenciaId: user.dependenciaId,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (!user || !user.isActive || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Correo o contrasena incorrectos');
    }
    await this.prisma.usuario.update({
      where: { id: user.id },
      data: { ultimoAcceso: new Date() },
    });
    return this.buildToken(user);
  }

  async cambiarPassword(user: Usuario, passwordActual: string, passwordNuevo: string) {
    const valid = await bcrypt.compare(passwordActual, user.password);
    if (!valid) {
      throw new BadRequestException('La contrasena actual es incorrecta');
    }
    const hash = await bcrypt.hash(passwordNuevo, 10);
    await this.prisma.usuario.update({ where: { id: user.id }, data: { password: hash } });
    return { ok: true };
  }

  private buildToken(user: Usuario) {
    const expires = Number(this.config.get('JWT_EXPIRES_MINUTES') ?? 480);
    const access_token = this.jwt.sign(
      { sub: user.id.toString(), role: user.rol },
      { expiresIn: `${expires}m` },
    );
    return {
      access_token,
      token_type: 'bearer',
      user: this.toUserResponse(user),
    };
  }
}
