import {
  Controller,
  Post,
  Body,
  UseGuards,
  BadRequestException,
  Param,
  Put,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

import {
  ApiTags,
  ApiOperation,
  ApiBody,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PasswordResetRequestDto } from './dto/password-reset-request.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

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
  @ApiOperation({
    summary: '로그아웃',
    description: '토큰을 블랙리스트에 추가 하여 로그아웃 처리',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: '로그아웃 성공' })
  @ApiResponse({ status: 401, description: 'JWT인증 실패' })
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Req() request: any): Promise<{ message: string }> {
    const authHeader = request.headers.authorization;
    const token = authHeader.split(' ')[1];
    await this.authService.logout(token);
    return { message: '로그아웃이 성공적으로 처리되었습니다.' };
  }

  @ApiOperation({
    summary: '비밀번호 재설정 요청',
    description: '이메일로 비밀번호 재설정 링크를 보냅니다.',
  })
  @ApiBody({
    description: '비밀번호 재설정을 요청할 이메일',
    type: PasswordResetRequestDto,
  })
  @ApiResponse({ status: 200, description: '비밀번호 재설정 이메일 발송 성공' })
  @ApiResponse({ status: 404, description: '이메일을 찾을 수 없음' })
  @Post('password/request-reset')
  async requestPasswordReset(
    @Body() passwordResetRequestDto: PasswordResetRequestDto,
  ): Promise<string> {
    return this.authService.sendResetLink(passwordResetRequestDto.email);
  }

  @ApiOperation({
    summary: '비밀번호 재설정',
    description: '토큰 검증 후 새 비밀번호로 변경합니다.',
  })
  @ApiBody({
    description: '새 비밀번호와 비밀번호 확인',
    type: ResetPasswordDto,
  })
  @ApiResponse({ status: 200, description: '비밀번호 변경 성공' })
  @ApiResponse({ status: 400, description: '비밀번호 확인 불일치' })
  @ApiResponse({ status: 400, description: '유효하지 않은 토큰' })
  @Post('password/reset/:token')
  async resetPassword(
    @Param('token') token: string,
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return this.authService.resetPassword(token, resetPasswordDto);
  }
}
