import { Controller, Get, Patch, Param } from '@nestjs/common';
import { NotificationService } from './notification.service';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { Notification } from './entities/notification.entity';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../auth/decorator/auth.decorator';
import { NotificationReadDto } from './dto/notification-read.dto';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiTags('Notification')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @ApiOperation({ summary: '사용자가 받은 알림 조회(읽지않음)' })
  @ApiResponse({
    status: 200,
    description: '사용자가 받은 알림 조회 성공',
    type: [Notification],
  })
  @ApiResponse({
    status: 404,
    description: '알림이 없습니다.',
  })
  @Get()
  async getNotifications(
    @User('id') userId: string,
  ): Promise<NotificationReadDto[]> {
    return this.notificationService.getNotificationsByUser(userId);
  }

  @ApiResponse({
    status: 200,
    description: '알림 읽음 처리 성공',
    schema: {
      example: '알림이 읽음 처리되었습니다.',
    },
  })
  @ApiResponse({
    status: 404,
    description: '알림을 찾을 수 없음',
  })
  @Patch(':id')
  async markAsRead(@Param('id') notificationId: number): Promise<string> {
    return this.notificationService.markAsRead(notificationId);
  }
}
