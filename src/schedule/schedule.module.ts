import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Schedule } from "./entity/schedule.entity";
import { ScheduleInfo } from "./entity/schedule_info.entity";
import { ScheduleLists } from "./entity/schedule_lists.entity";
import { AuthModule } from "@root/auth/auth.module";
import { UserModule } from "@root/user/user.module";
import { ScheduleController } from "./schedule.controller";
import { ScheduleService } from "./schedule.service";
import { Friend } from "@root/friend/entities/friend.entity";
import { ScheduleLocation } from "./entity/schedule_location.entity";
import { MulterModule } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { v6 as uuidv6 } from 'uuid';
import { NotificationModule } from '@root/notification/notification.module';
import { ScheduleGuard } from "./guard/schedule.guard";

@Module({
  imports: [
    TypeOrmModule.forFeature([Schedule, ScheduleInfo, ScheduleLists, Friend, ScheduleLocation]),
    MulterModule.register({
      storage: diskStorage({
        destination: './upload/schedule',
        filename: (req, file, callback) => {
          const uuidFile = `${uuidv6()}-${file.originalname}`;
          callback(null, uuidFile);
        }
      })
    }),
    AuthModule,
    UserModule,
    NotificationModule,
  ],
  controllers: [ScheduleController],
  providers: [ScheduleService, ScheduleGuard],
})
export class ScheduleModule {}
