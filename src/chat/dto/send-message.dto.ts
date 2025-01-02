import { IsString, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({
    description: '채팅방 ID',
    example: 1,
  })
  @IsNumber()
  roomId: number;

  @ApiProperty({
    description: '메시지를 보낸 사람의 이름',
    example: '홍길동',
  })
  @IsString()
  sender: string;

  @ApiProperty({
    description: '보내는 메시지의 내용',
    example: '안녕하세요, 테스트 메시지입니다!',
  })
  @IsString()
  message: string;
}
