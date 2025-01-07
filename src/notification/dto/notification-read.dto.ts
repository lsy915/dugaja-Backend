import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../entities/notification.entity';

export class NotificationReadDto {
  @ApiProperty({
    description: '알림 ID',
    example: 5,
  })
  id: number;

  @ApiProperty({
    description: '알림을 보낸 사용자 이름',
    example: '김철수',
  })
  sendername: string;

  @ApiProperty({
    description: '알림 유형',
    example: NotificationType.FRIEND_REQUEST,
  })
  type: NotificationType;

  @ApiProperty({
    description: '알림 읽음 여부',
    example: false,
  })
  isRead: boolean;
}
