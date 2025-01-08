import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository, In } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { User } from '@root/user/entities/user.entity';
import { NotificationType } from './entities/notification.entity';
import { ScheduleInfo } from '@root/schedule/entity/schedule_info.entity';
import { NotificationReadDto } from './dto/notification-read.dto';
import { ScheduleLists } from '@root/schedule/entity/schedule_lists.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(ScheduleInfo)
    private readonly scheduleInfoRepository: Repository<ScheduleInfo>,
    @InjectRepository(ScheduleLists)
    private readonly listsRepository: Repository<ScheduleLists>,
  ) {}

  async createAndSendNotification(
    createNotificationDto: CreateNotificationDto,
  ): Promise<string> {
    const { userId, message, type, senderName } = createNotificationDto;
    console.log('Create Notification DTO:', createNotificationDto);
    const user = await this.userRepository.findOne({ where: { id: userId } });
    console.log('Target User:', user);

    if (!user) {
      throw new NotFoundException(
        `ID가 ${userId}인 사용자를 찾을 수 없습니다.`,
      );
    }

    const notification = this.notificationRepository.create({
      user,
      message,
      type,
      isRead: false,
      senderName,
    });
    console.log('Created Notification Object:', notification);

    await this.notificationRepository.save(notification);
    console.log('Notification Saved Successfully');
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

    const formatDate = (date: Date) => date.toISOString().split('T')[0];
    const todayFormatted = formatDate(today);
    const sevenDaysLaterFormatted = formatDate(sevenDaysLater);
    const threeDaysLaterFormatted = formatDate(threeDaysLater);
    const oneDayLaterFormatted = formatDate(oneDayLater);

    const scheduleInfos = await this.scheduleInfoRepository
      .createQueryBuilder('scheduleInfo')
      .innerJoinAndSelect('scheduleInfo.schedule', 'schedule')
      .innerJoinAndSelect('schedule.user', 'user')
      .where('scheduleInfo.type = :type', { type: 'start' })
      .andWhere(
        `(scheduleInfo.date BETWEEN :today AND :sevenDaysLater
          OR scheduleInfo.date BETWEEN :today AND :threeDaysLater
          OR scheduleInfo.date BETWEEN :today AND :oneDayLater)`,
        {
          today: `${todayFormatted}T00:00:00`,
          sevenDaysLater: `${sevenDaysLaterFormatted}T23:59:59`,
          threeDaysLater: `${threeDaysLaterFormatted}T23:59:59`,
          oneDayLater: `${oneDayLaterFormatted}T23:59:59`,
        },
      )
      .getMany();

    if (!scheduleInfos.length) {
      return;
    }

    const existingNotifications = await this.notificationRepository.find({
      where: { user: In(scheduleInfos.map((info) => info.schedule.user.id)) },
      relations: ['user'],
    });

    for (const scheduleInfo of scheduleInfos) {
      const schedule = scheduleInfo.schedule;
      const user = schedule?.user;

      if (!schedule || !user) {
        continue;
      }

      const daysLeft = Math.ceil(
        (new Date(scheduleInfo.date).getTime() - today.getTime()) /
          (1000 * 60 * 60 * 24),
      );

      const checklist = await this.listsRepository.find({
        where: { schedule: { id: schedule.id }, type: 'check' },
      });

      const checklistItems = checklist.map((item) => item.content).join(', ');

      let message = '';
      if (daysLeft === 7) {
        message = `${schedule.title} 여행 일정이 7일 남았습니다. 체크리스트: ${checklistItems}`;
      } else if (daysLeft === 3) {
        message = `${schedule.title} 여행 일정이 3일 남았습니다. 체크리스트: ${checklistItems}`;
      } else if (daysLeft === 1) {
        message = `${schedule.title} 여행 일정이 1일 남았습니다. 체크리스트: ${checklistItems}`;
      } else {
        continue;
      }

      const isDuplicate = existingNotifications.some(
        (n) => n.user.id === user.id && n.message === message,
      );

      if (!isDuplicate) {
        console.log('Creating Notification for User:', {
          userId: user.id,
          message,
        });
        await this.createAndSendNotification({
          userId: user.id,
          message,
          type: NotificationType.SCHEDULE_START,
          senderName: user.name,
        });
      }

      if (schedule.friends) {
        for (const friend of schedule.friends) {
          const friendId =
            friend.userId === user.id ? friend.friendId : friend.userId;

          const isFriendDuplicate = existingNotifications.some(
            (n) => n.user.id === friendId && n.message === message,
          );

          if (!isFriendDuplicate) {
            await this.createAndSendNotification({
              userId: friendId,
              message,
              type: NotificationType.SCHEDULE_START,
              senderName: user.name,
            });
          }
        }
      }
    }
  }

  async getNotificationsByUser(userId: string): Promise<NotificationReadDto[]> {
    const notifications = await this.notificationRepository.find({
      where: { user: { id: userId }, isRead: false },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });

    console.log('Fetched Notifications for User:', notifications);

    if (!notifications.length) {
      throw new NotFoundException(
        `ID가 ${userId}인 사용자를 위한 새 알림이 없습니다.`,
      );
    }

    return notifications.map((notification) => ({
      id: notification.id,
      senderName: notification.senderName,
      type: notification.type,
      isRead: notification.isRead,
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
