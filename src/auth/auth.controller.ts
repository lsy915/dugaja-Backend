import {
  Controller,
  Post,
  Body,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    const { role } = loginDto;

    if (role === 'admin') {
      return this.authService.loginAdmin(loginDto);
    } else if (role === 'user' || !role) {
      return this.authService.login(loginDto);
    } else {
      throw new BadRequestException('유효하지 않은 role 값입니다.');
    }
  }
}
