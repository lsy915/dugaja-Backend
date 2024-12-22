import {
  Controller,
  Post,
  Body,
  UseGuards,
  BadRequestException,
  Param,
  Put,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';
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
  @UseGuards(JwtAuthGuard, AdminGuard)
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

  @ApiOperation({
    summary: '로그인한 유저의 비밀번호 변경',
    description:
      '로그인한 사용자가 자신의 이메일과 이름을 확인한 후 비밀번호를 변경합니다.',
  })
  @ApiBearerAuth()
  @ApiBody({
    description: '이메일, 이름, 새 비밀번호와 비밀번호 확인',
    type: ResetPasswordDto,
  })
  @ApiResponse({ status: 200, description: '비밀번호 변경 성공' })
  @ApiResponse({ status: 404, description: '사용자 정보를 찾을 수 없음' })
  @ApiResponse({ status: 400, description: '비밀번호 확인 불일치' })
  @UseGuards(JwtAuthGuard)
  @Put('password/update')
  async updatePassword(
    @Body('id') userId: string,
    @Body('email') email: string,
    @Body('name') name: string,
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<string> {
    return this.authService.updatePassword(
      userId,
      email,
      name,
      resetPasswordDto,
    );
  }
}
