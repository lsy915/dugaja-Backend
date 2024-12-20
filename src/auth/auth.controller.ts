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
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: '사용자/관리자 로그인',
    description:
      '일반 사용자 및 관리자 로그인을 처리합니다. role로 사용자를 구분합니다.',
  })
  @ApiBody({
    description: '로그인 정보 (이메일, 비밀번호, 역할)',
    type: LoginDto,
  })
  @ApiResponse({ status: 200, description: '로그인 성공' })
  @ApiResponse({ status: 400, description: '유효하지 않은 요청 값' })
  @ApiResponse({
    status: 401,
    description: '이메일 또는 비밀번호가 올바르지 않음',
  })
  @ApiResponse({ status: 403, description: '관리자 권한 없음' })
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
