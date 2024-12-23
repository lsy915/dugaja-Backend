import { Module} from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Post } from "./entity/post.entity";
import { AuthModule } from "@root/auth/auth.module";
import { UserModule } from "@root/user/user.module";
import { PostIMG } from "./entity/postImg.entity";
import { PostController } from "./post.controller";
import { PostService } from "./post.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([Post, PostIMG]),
    AuthModule,
    UserModule,
    // 댓글모듈
  ],
  controllers: [PostController],
  providers: [PostService],
})
export class PostModule {}