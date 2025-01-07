import { Controller, Get, Patch, Param, Post } from '@nestjs/common';
import { NotificationService } from './notification.service';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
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

  @ApiOperation({
    summary: '유저가 받은 알림 조회(읽지않음)',
    description:
      '유저가 읽지 않은 알림 목록을 조회합니다. isRead값이 false인 알림을 조회 합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '사용자가 받은 알림 조회 성공',
    type: [NotificationReadDto],
  })
  @ApiResponse({
    status: 404,
    description: '알림이 없습니다.',
  })
  @Get()
  async getNotifications(
    @User('id') userId: string,
    @User('name') userName: string,
  ): Promise<NotificationReadDto[]> {
    return this.notificationService.getNotificationsByUser(userId, userName);
  }

  @ApiOperation({
    summary: '알림 읽음 처리',
    description:
      '알림 id 기반으로 해당 알림을 읽음 상태로 변경합니다. 알림이 존재하면 해당 알림의 isRead 상태를 true로 업데이트 합니다.',
  })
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

  @ApiOperation({
    summary: '일정 기반 알림 생성 (테스트용)',
    description:
      '이 api는 테스트용 실제 사용은 하지 않는 api입니다. 일정 정보에서 시작 날짜를 기준으로 7일 전, 3일 전, 1일 전에 해당하는 알림을 생성합니다.',
  })
  @ApiResponse({
    status: 201,
    description: '일정 알림 생성 성공',
  })
  @Post('test')
  async triggerScheduleNotifications(): Promise<{ message: string }> {
    await this.notificationService.generateScheduleNotifications();
    return { message: '일정 알림 생성 작업이 실행되었습니다.' };
  }
}
