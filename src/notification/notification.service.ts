import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { User } from '@root/user/entities/user.entity';
import { NotificationType } from './entities/notification.entity';
import { ScheduleInfo } from '@root/schedule/entity/schedule_info.entity';
import { NotificationReadDto } from './dto/notification-read.dto';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ScheduleInfo)
    private readonly scheduleInfoRepository: Repository<ScheduleInfo>,
  ) {}

  async createAndSendNotification(
    createNotificationDto: CreateNotificationDto,
  ): Promise<string> {
    const { userId, message, type } = createNotificationDto;
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(
        `ID가 ${userId}인 사용자를 찾을 수 없습니다.`,
      );
    }

    const notification = this.notificationRepository.create({
      user,
      message,
      type,
    });
    await this.notificationRepository.save(notification);

    return '알림이 생성되었습니다.';
  }

  async generateScheduleNotifications(): Promise<void> {
    const today = new Date();
    const sevenDaysLater = new Date(today);
    const threeDaysLater = new Date(today);
    const oneDayLater = new Date(today);

    sevenDaysLater.setDate(today.getDate() + 7);
    threeDaysLater.setDate(today.getDate() + 3);
    oneDayLater.setDate(today.getDate() + 1);

    const scheduleInfos = await this.scheduleInfoRepository
      .createQueryBuilder('scheduleInfo')
      .innerJoinAndSelect('scheduleInfo.schedule', 'schedule')
      .innerJoinAndSelect('schedule.user', 'user')
      .where('scheduleInfo.type = :type', { type: 'start' })
      .andWhere('scheduleInfo.date BETWEEN :today AND :sevenDaysLater', {
        today,
        sevenDaysLater,
      })
      .orWhere('scheduleInfo.date BETWEEN :today AND :threeDaysLater', {
        today,
        threeDaysLater,
      })
      .orWhere('scheduleInfo.date BETWEEN :today AND :oneDayLater', {
        today,
        oneDayLater,
      })
      .getMany();

    const existingNotifications = await this.notificationRepository.find({
      where: { user: In(scheduleInfos.map((info) => info.schedule.user.id)) },
    });

    for (const scheduleInfo of scheduleInfos) {
      const schedule = scheduleInfo.schedule;
      const user = schedule.user;
      const daysLeft = Math.ceil(
        (new Date(scheduleInfo.date).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      );

      const message = `${schedule.title} 여행 일정이 ${daysLeft}일 남았습니다.`;
      const isDuplicate = existingNotifications.some(
        (n) => n.user.id === user.id && n.message === message,
      );

      if (!isDuplicate) {
        await this.createAndSendNotification({
          userId: user.id,
          message,
          type: NotificationType.SCHEDULE_START,
        });
      }
    }
  }

  async getNotificationsByUser(userId: string): Promise<NotificationReadDto[]> {
    const notifications = await this.notificationRepository.find({
      where: { user: { id: userId }, isRead: false },
      order: { createdAt: 'DESC' },
    });

    if (notifications.length === 0) {
      throw new NotFoundException(
        `ID가 ${userId}인 사용자를 위한 새 알림이 없습니다.`,
      );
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
