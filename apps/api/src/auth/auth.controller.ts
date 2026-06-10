import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Usuario } from '@prisma/client';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { AuthResponseDto, CambiarPasswordDto, LoginDto, UserResponseDto } from './dto/auth.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @ApiOkResponse({ type: AuthResponseDto })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOkResponse({ type: UserResponseDto })
  me(@CurrentUser() user: Usuario) {
    return this.auth.toUserResponse(user);
  }

  @Patch('cambiar-password')
  @ApiBearerAuth()
  cambiarPassword(@CurrentUser() user: Usuario, @Body() dto: CambiarPasswordDto) {
    return this.auth.cambiarPassword(user, dto.passwordActual, dto.passwordNuevo);
  }
}
