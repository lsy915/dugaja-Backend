import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Bookmark } from "./entity/bookmark.entity";
import { BookmarkService } from "./bookmark.service";
import { BookmarkController } from "./bookmark.controller";
import { AuthModule } from "@root/auth/auth.module";
import { UserModule } from "@root/user/user.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Bookmark]),
    AuthModule,
    UserModule,
  ],
  controllers: [BookmarkController],
  providers: [BookmarkService],
})
export class BookmarkModule {}