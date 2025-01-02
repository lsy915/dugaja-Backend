import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoomDto {
  @ApiProperty({
    description: '채팅방을 생성하는 사용자의 ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  userId: string;

  @ApiProperty({
    description: '채팅방을 생성하는 사용자의 이름',
    example: '홍길동',
  })
  @IsString()
  userName: string;
}
