import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { getTypeOrmModule } from './common/database/TypeOrmModule';
import { LoggerModule } from './common/logger.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { BookmarkModule } from './bookmark/bookmark.module';
import { PostModule } from './post/post.module';
import { FriendModule } from './friend/friend.module';
import { CommentModule } from './comment/comment.module';
import { NotificationModule } from './notification/notification.module';
import { ReportModule } from './report/report.module';
import { ScheduleModule } from './schedule/schedule.module';
import { ChatModule } from './chat/chat.module';
import { ChatMockController } from './chat/chat.mock.cotroller';
import { SearchModule } from './search/search.module';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    getTypeOrmModule(),
    // 모듈추가
    LoggerModule,
    UserModule,
    AuthModule,
    BookmarkModule,
    PostModule,
    FriendModule,
    CommentModule,
    NotificationModule,
    ReportModule,
    ScheduleModule,
    ChatModule,
    SearchModule,
  ],
  controllers: [AppController, ChatMockController],
  providers: [AppService],
})
export class AppModule {}
