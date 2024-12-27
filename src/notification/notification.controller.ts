import { Controller, Get } from '@nestjs/common';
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

@ApiTags('Notification')
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @ApiOperation({ summary: '사용자가 받은 알림 조회' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiResponse({
    status: 200,
    description: '사용자가 받은 모든 알림 조회 성공',
    type: [Notification],
  })
  @Get()
  async getNotifications(@User('id') userId: string): Promise<Notification[]> {
    return this.notificationService.getNotificationsByUser(userId);
  }
}
