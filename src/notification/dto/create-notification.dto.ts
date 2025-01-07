import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { NotificationType } from '../entities/notification.entity';

export class CreateNotificationDto {
  @ApiProperty({
    description: '알림 메시지',
    example: '새로운 친구 요청이 있습니다.',
  })
  message: string;

  @ApiProperty({
    description: '알림 대상 사용자 ID',
    example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e',
  })
  userId: string;

  @ApiProperty({
    description: '알림 유형',
    example: NotificationType.FRIEND_REQUEST,
  })
  @IsEnum(NotificationType, {
    message:
      '알림 유형은 friend_request, schedule_invite, 또는 schedule_start만 가능합니다.',
  })
  type: NotificationType;

  @ApiProperty({ description: '알림 보낸 사람의 이름', example: '김철수' })
  senderName: string;
}
