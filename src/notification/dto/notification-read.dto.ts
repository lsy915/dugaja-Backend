import { ApiProperty } from '@nestjs/swagger';
import { NotificationType } from '../entities/notification.entity';

export class NotificationReadDto {
  @ApiProperty({
    description: '알림 ID',
    example: 5,
  })
  id: number;

  @ApiProperty({
    description: '알림 내용',
    example: '새로운 친구 요청이 있습니다.',
  })
  message: string;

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
