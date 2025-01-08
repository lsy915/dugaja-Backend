import { IsEmail, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: '유저의 이메일 주소',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: '유효한 이메일 형식이 필요합니다.' })
  @IsNotEmpty({ message: '이메일은 필수 입니다.' })
  email: string;

  @ApiProperty({
    description: '유저의 비밀번호',
    example: 'password123',
  })
  @IsNotEmpty({ message: '비밀번호는 필수입니다.' })
  password: string;

  @ApiPropertyOptional({
    description: '유저의 역할 (user 또는 admin)',
    example: 'user',
    default: 'user',
  })
  @IsOptional()
  @IsIn(['user', 'admin'], { message: 'role은 user 또는 admin만 가능합니다.' })
  role?: string;
}
