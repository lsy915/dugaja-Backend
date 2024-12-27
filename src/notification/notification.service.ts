import { Injectable } from '@nestjs/common';
import { NotificationGateway } from './notification.gateway';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { User } from '@root/user/entities/user.entity';
import { NotFoundException } from '@nestjs/common';
import { NotificationReadDto } from './dto/notification-read.dto';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationGateway: NotificationGateway,
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async createAndSendNotification(
    createNotificationDto: CreateNotificationDto,
  ): Promise<void> {
    const { userId, message, type } = createNotificationDto;
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    const notification = this.notificationRepository.create({
      user,
      message,
      type,
    });
    await this.notificationRepository.save(notification);

    this.notificationGateway.sendNotification(userId, message, type);
  }

  async getNotificationsByUser(userId: string): Promise<NotificationReadDto[]> {
    const notifications = await this.notificationRepository.find({
      where: { user: { id: userId }, isRead: false },
      order: { createdAt: 'DESC' },
    });

    if (notifications.length === 0) {
      throw new NotFoundException('알림이 없습니다.');
    }

    return notifications.map((notification) => ({
      id: notification.id,
      message: notification.message,
      type: notification.type,
    }));
  }

  async markAsRead(notificationId: number): Promise<string> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException('알림을 찾을 수 없습니다.');
    }

    notification.isRead = true;
    await this.notificationRepository.save(notification);

    return '알림이 읽음 처리되었습니다.';
  }
}
