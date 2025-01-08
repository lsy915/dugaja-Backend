<<<<<<< HEAD
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule, ConfigService } from "@nestjs/config";
import * as path from 'path';
=======
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '@root/user/entities/user.entity';
import { Notification } from '@root/notification/entities/notification.entity';
import { Bookmark } from '@root/bookmark/entity/bookmark.entity';
import { Post } from '@root/post/entity/post.entity';
import { PostIMG } from '@root/post/entity/postImg.entity';
import { Comment } from '@root/comment/entity/comment.entity';
import { Report } from '@root/report/entity/report.entity';
import { Friend } from '@root/friend/entities/friend.entity';
import { Schedule } from '@root/schedule/entity/schedule.entity';
import { ScheduleInfo } from '@root/schedule/entity/schedule_info.entity';
import { ScheduleLists } from '@root/schedule/entity/schedule_lists.entity';
import { ScheduleLocation } from '@root/schedule/entity/schedule_location.entity';
import { ChatMessage } from '@root/chat/entities/chat-message.entity';
import { ChatRoom } from '@root/chat/entities/chat-room.entity';
>>>>>>> dev

export function getTypeOrmModule() {
  return TypeOrmModule.forRootAsync({
    imports: [ConfigModule],
    inject: [ConfigService],
    useFactory: (configService: ConfigService) => ({
      type: 'mysql',
      host: configService.get<string>('DB_HOST', 'localhost'),
      port: configService.get<number>('DB_PORT', 3306), //postgres = 5432
      username: configService.get<string>('DB_USERNAME'),
      password: configService.get<string>('DB_PASSWORD'),
      database: configService.get<string>('DB_NAME'),
<<<<<<< HEAD
      entities: [path.join(__dirname, '..', '**/*.entity.{js,ts}'),],
=======
      entities: [
        User,
        Bookmark,
        Post,
        PostIMG,
        Comment,
        Friend,
        Notification,
        Report,
        Schedule,
        ScheduleInfo,
        ScheduleLists,
        ScheduleLocation,
        ChatMessage,
        ChatRoom,
      ],
>>>>>>> dev
      logging: true,
      synchronize: true,
    })
  })
}