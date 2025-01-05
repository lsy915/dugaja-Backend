import { ApiProperty } from '@nestjs/swagger';

export class ChatRoomDto {
  @ApiProperty({ example: 1, description: '채팅방 ID' })
  roomId: number;

  @ApiProperty({ example: '홍길동', description: '사용자 이름' })
  userName: string;

  @ApiProperty({ example: '관리자1', description: '관리자 이름' })
  adminName: string;

  @ApiProperty({
    example: '2025-01-01T12:34:56Z',
    description: '채팅방 생성 시간',
  })
  createdAt: string;

  @ApiProperty({
    example: '최근 메시지 내용',
    description: '가장 최근 메시지',
  })
  recentMessage: string;
}
