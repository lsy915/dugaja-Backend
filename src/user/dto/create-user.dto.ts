import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

//유효성 검증 클래스
@ValidatorConstraint({ name: 'MatchPasswords', async: false })
export class MatchPasswords implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments): boolean {
    const { object } = args;
    return confirmPassword === (object as any).password;
  }

  defaultMessage(): string {
    return '비밀번호가 일치하지 않습니다.';
  }
}

// DTO 클래스
export class CreateUserDto {
  @ApiProperty({
    description: '사용자의 이메일 주소',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: '올바른 이메일 형식을 입력해주세요' })
  @IsNotEmpty({ message: '이메일은 필수 입력값 입니다.' })
  email: string;

  @ApiProperty({
    description: '사용자의 이름',
    example: '홍길동',
  })
  @IsNotEmpty({ message: '이름은 필수 입력값 입니다.' })
  name: string;

  @ApiProperty({
    description: '사용자의 비밀번호',
    example: 'password123',
    minLength: 8,
  })
  @IsNotEmpty({ message: '비밀번호는 필수 입력값 입니다.' })
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다.' })
  password: string;

  @ApiProperty({
    description: '비밀번호 확인',
    example: 'password123',
  })
  @IsNotEmpty({ message: '비밀번호 확인은 필수 입력값입니다.' })
  @Validate(MatchPasswords)
  confirmPassword: string;
}
