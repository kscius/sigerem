import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Rol } from '@prisma/client';

describe('AuthService', () => {
  let service: AuthService;
  const prisma = {
    usuario: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: { sign: jest.fn().mockReturnValue('token') } },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue(480) } },
      ],
    }).compile();
    service = module.get(AuthService);
    jest.clearAllMocks();
  });

  it('login correcto retorna token', async () => {
    const hash = await bcrypt.hash('Sigerem2024!', 10);
    prisma.usuario.findUnique.mockResolvedValue({
      id: 1n,
      email: 'municipal@sigerem.gob.mx',
      password: hash,
      isActive: true,
      rol: Rol.MUNICIPAL,
      username: 'municipal',
      nombreCompleto: 'Test',
      municipioId: 1n,
      dependenciaId: null,
    });
    prisma.usuario.update.mockResolvedValue({});
    const result = await service.login({ email: 'municipal@sigerem.gob.mx', password: 'Sigerem2024!' });
    expect(result.access_token).toBe('token');
  });

  it('login incorrecto lanza UnauthorizedException', async () => {
    prisma.usuario.findUnique.mockResolvedValue(null);
    await expect(
      service.login({ email: 'x@test.com', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('usuario inactivo lanza UnauthorizedException', async () => {
    const hash = await bcrypt.hash('pass', 10);
    prisma.usuario.findUnique.mockResolvedValue({ email: 'x@test.com', password: hash, isActive: false });
    await expect(
      service.login({ email: 'x@test.com', password: 'pass' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
