import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    description: '새 이름',
    example: '홍길동',
  })
  name?: string;

  @ApiPropertyOptional({
    description: '새 비밀번호',
    example: 'npassword123',
  })
  password?: string;
}
