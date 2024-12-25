import { Injectable } from '@nestjs/common';
import { NotificationGateway } from './notification.gateway';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationGateway: NotificationGateway,
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
  ) {}

  async createAndSendNotification(
    createNotificationDto: CreateNotificationDto,
  ): Promise<void> {
    const { userId, message, type } = createNotificationDto;

    const notification = this.notificationRepository.create({
      userId,
      message,
      type,
    });
    await this.notificationRepository.save(notification);

    this.notificationGateway.sendNotification(userId, message, type);

    if (type === 'friend_request') {
      console.log('친구 요청 알림 처리');
    } else if (type === 'schedule_invite') {
      console.log('일정 초대 알림 처리');
    }
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return this.notificationRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}
