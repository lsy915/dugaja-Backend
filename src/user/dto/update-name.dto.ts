import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UpdateNameDto {
  @ApiProperty({
    description: '새 이름',
    example: '홍길동',
  })
  @IsString()
  name: string;
}
