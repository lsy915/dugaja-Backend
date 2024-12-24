import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Report } from "./entity/report.entity";
import { AuthModule } from "@root/auth/auth.module";
import { UserModule } from "@root/user/user.module";
import { PostModule } from "@root/post/post.module";
import { ReportController } from "./report.controller";
import { ReportService } from "./report.service";
import { Post } from "@root/post/entity/post.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([Report, Post]),
    AuthModule,
    UserModule,
  ],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}