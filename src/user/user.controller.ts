import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateNameDto } from './dto/update-name.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { User } from './entities/user.entity';
import {
  ApiOperation,
  ApiTags,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User as UserDecorator } from '../auth/decorator/auth.decorator';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({
    summary: '내 정보 확인',
    description: 'JWT 인증된 유저의 아이디와 이름, 이메일을 반환합니다.',
  })
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: '유저 이름과 아이디, 이메일 반환, 권한 반환 성공',
  })
  @ApiResponse({ status: 401, description: 'JWT 인증 실패' })
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getUserInfo(@UserDecorator('id') userId: string) {
    return this.userService.getUserName(userId);
  }

  @ApiOperation({
    summary: '회원가입',
    description: '새로운 유저를 등록합니다.',
  })
  @ApiResponse({ status: 201, description: '회원가입 성공.' })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청. (비밀번호 불일치 등)',
  })
  @ApiResponse({ status: 409, description: '이미 존재하는 이메일입니다.' })
  @ApiResponse({ status: 422, description: '이미 존재하는 이름입니다.' })
  @Post('signup')
  async signup(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.userService.create(createUserDto);
  }

  @ApiOperation({
    summary: '유저 이름 수정',
    description: '로그인한 유저의 이름을 수정합니다.',
  })
  @ApiBearerAuth()
  @ApiBody({ type: UpdateNameDto })
  @ApiResponse({ status: 200, description: '이름 수정 성공' })
  @ApiResponse({ status: 404, description: '유저를 찾을 수 없음' })
  @ApiResponse({ status: 409, description: '이미 존재하는 이름' })
  @UseGuards(JwtAuthGuard)
  @Put('name')
  async updateUser(
    @UserDecorator('id') userId: string,
    @Body() updateNameDto: UpdateNameDto,
  ): Promise<string> {
    return this.userService.updateUser(userId, { name: updateNameDto.name });
  }

  @ApiOperation({
    summary: '비밀번호 변경',
    description: '현재 비밀번호를 확인하고 새 비밀번호를 설정합니다.',
  })
  @ApiBearerAuth()
  @ApiBody({ type: UpdatePasswordDto })
  @ApiResponse({ status: 200, description: '비밀번호 변경 성공' })
  @ApiResponse({ status: 400, description: '현재 비밀번호 불일치' })
  @ApiResponse({ status: 404, description: '유저를 찾을 수 없음' })
  @ApiResponse({ status: 422, description: '비밀번호와 비밀번호 확인 불일치' })
  @UseGuards(JwtAuthGuard)
  @Put('password')
  async updatePassword(
    @UserDecorator('id') userId: string,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ): Promise<string> {
    return this.userService.updatePassword(userId, updatePasswordDto);
  }

  @ApiOperation({
    summary: '회원 탈퇴',
    description: '유저의 계정을 삭제합니다.',
  })
  @ApiBearerAuth()
  @ApiResponse({ status: 200, description: '회원 탈퇴 성공' })
  @ApiResponse({ status: 404, description: '유저를 찾을 수 없음' })
  @UseGuards(JwtAuthGuard)
  @Delete()
  async deleteUser(@UserDecorator('id') userId: string): Promise<string> {
    return this.userService.deleteUser(userId);
  }
}
