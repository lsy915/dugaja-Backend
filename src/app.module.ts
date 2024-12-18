import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { getTypeOrmModule } from './common/database/TypeOrmModule';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    getTypeOrmModule(),
    // 모듈추가
    
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
