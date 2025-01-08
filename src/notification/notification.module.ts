import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationService } from './notification.service';
import { Notification } from './entities/notification.entity';
import { NotificationController } from './notification.controller';
import { NotificationTask } from './notification.task';
import { UserModule } from '@root/user/user.module';
import { Schedule } from '@root/schedule/entity/schedule.entity';
import { ScheduleInfo } from '@root/schedule/entity/schedule_info.entity';
import { ScheduleLists } from '@root/schedule/entity/schedule_lists.entity';
import { Friend } from '@root/friend/entities/friend.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Notification,
      Schedule,
      ScheduleInfo,
      ScheduleLists,
      Friend,
    ]),
    UserModule,
  ],
  controllers: [NotificationController],
  providers: [NotificationService, NotificationTask],
  exports: [NotificationService],
})
export class NotificationModule {}
