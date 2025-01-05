import { ApiProperty } from '@nestjs/swagger';

export class ChatRoomDto {
  @ApiProperty({ example: 1, description: '채팅방 ID' })
  roomId: number;

  @ApiProperty({ example: '홍길동님의 상담 방', description: '채팅방 이름' })
  roomName: string;
}
