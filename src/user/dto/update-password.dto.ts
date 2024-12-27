import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength } from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty({
    description: '현재 비밀번호',
    example: 'oldpassword123',
  })
  @IsNotEmpty({ message: '현재 비밀번호는 필수 입력값 입니다.' })
  currentPassword: string;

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
