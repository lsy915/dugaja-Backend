import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty({
    description: '유저 이메일',
    example: 'user@example.com',
  })
  @IsNotEmpty({ message: '이메일은 필수 입력값 입니다.' })
  email: string;

  @ApiProperty({ description: '유저 이름', example: '김길동' })
  @IsNotEmpty({ message: '이름은 필수 입력값 입니다.' })
  name: string;

  @ApiProperty({
    description: '새 비밀번호',
    example: 'npassword12345',
  })
  @IsNotEmpty({ message: '새로운 비밀번호는 필수 입력값 입니다.' })
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
  newPassword: string;

  @ApiProperty({
    description: '새 비밀번호 확인',
    example: 'npasswrod12345',
  })
  @IsNotEmpty({ message: '비밀번호 확인은 필수 입력값 입니다.' })
  confirmPassword: string;
}
