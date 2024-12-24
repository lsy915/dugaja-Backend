import { ApiProperty } from '@nestjs/swagger';

export class ReceivedFriendRequestDto {
  @ApiProperty({ description: '요청 ID', example: 1 })
  id: number;

  @ApiProperty({ description: '요청한 사용자 이름', example: '이친구' })
  name: string;
}
