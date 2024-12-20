import { IsEmail, IsNotEmpty, IsOptional, IsIn } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: '유효한 이메일 형식이 필요합니다.' })
  @IsNotEmpty({ message: '이메일은 필수 입니다.' })
  email: string;

  @IsNotEmpty({ message: '비밀번호는 필수입니다.' })
  password: string;

  @IsOptional()
  @IsIn(['user', 'admin'], { message: 'role은 user 또는 admin만 가능합니다.' })
  role?: string;
}
