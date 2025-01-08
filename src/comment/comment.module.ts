import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Comment } from "./entity/comment.entity";
import { AuthModule } from "@root/auth/auth.module";
import { UserModule } from "@root/user/user.module";
import { CommentController } from "./comment.controller";
import { CommentService } from "./comment.service";
import { Post } from "@root/post/entity/post.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Comment, Post]),
    AuthModule,
    UserModule,
  ],
  controllers: [CommentController],
  providers: [CommentService],
})
export class CommentModule {}